#!/usr/bin/env bash
# Mise à jour de Yekola en production, À LANCER SUR LE SERVEUR :
#   sudo /srv/yekola/app/deploy/scripts/deploy.sh [branche]   (main par défaut)
#
# Étapes (docs/deploiement.md, « Mettre à jour ») :
#  1. vérifie les fichiers de secrets (présents, bons droits, remplis) ;
#  2. récupère le code (git, avance rapide seulement) ;
#  3. construit l'api dans une nouvelle version (/srv/yekola/releases/…),
#     pendant que l'ancienne continue de tourner ;
#  4. sauvegarde la base, puis lance les migrations et la synchro du contenu ;
#  5. bascule sur la nouvelle version ; si elle ne répond pas, revient à
#     l'ancienne ;
#  6. construit le front et le publie (api d'abord : l'api reste compatible
#     avec l'ancien front des apps installées).
set -euo pipefail

BRANCH="${1:-main}"
ROOT=/srv/yekola
APP="$ROOT/app"
RELEASES="$ROOT/releases"
CURRENT="$ROOT/current-api"
WWW="$ROOT/www"
API_ENV=/etc/yekola/api.env
WEB_ENV="$APP/web/.env.production"
KEEP_RELEASES=5

step() { printf '\n== %s\n' "$*"; }
fail() { printf '❌ %s\n' "$*" >&2; exit 1; }
as_yekola() { sudo -u yekola -H -- bash -c "$1"; }

[ "$(id -u)" = 0 ] || fail "à lancer avec sudo"
id yekola >/dev/null 2>&1 || fail "l'utilisateur yekola n'existe pas (docs/deploiement.md, étape 4)"

# 1. Secrets : saisis à la main sur le serveur, jamais dans git
step "Vérification des secrets"
[ -f "$API_ENV" ] || fail "$API_ENV manquant (modèle : deploy/env/api.env.example)"
[ "$(stat -c '%a %U %G' "$API_ENV")" = "640 root yekola" ] \
  || fail "$API_ENV doit avoir les droits 640 root:yekola (sudo chown root:yekola $API_ENV && sudo chmod 640 $API_ENV)"
if grep -q '<À REMPLIR' "$API_ENV"; then
  fail "$API_ENV contient encore des « <À REMPLIR …> »"
fi
grep -q '^NODE_ENV=production$' "$API_ENV" || fail "$API_ENV : NODE_ENV=production manquant"
[ -f "$WEB_ENV" ] || fail "$WEB_ENV manquant (modèle : deploy/env/web.env.example)"
echo "ok"

# 2. Code
step "Récupération du code ($BRANCH)"
as_yekola "cd '$APP' && test -z \"\$(git status --porcelain)\"" \
  || fail "des fichiers ont été modifiés à la main dans $APP : à régler avant de déployer"
as_yekola "cd '$APP' && git fetch --prune origin && git checkout -q '$BRANCH' && git merge --ff-only -q 'origin/$BRANCH'"
SHA="$(as_yekola "cd '$APP' && git rev-parse --short=12 HEAD")"
echo "version $SHA"

# 3. Api : construite à part, l'ancienne version tourne toujours
RELEASE="$RELEASES/api-$SHA"
step "Construction de l'api ($RELEASE)"
as_yekola "cd '$APP/api' && npm ci --no-audit --no-fund && node ace build"
as_yekola "rm -rf '$RELEASE' && mkdir -p '$RELEASES' && cp -a '$APP/api/build' '$RELEASE' && rm -rf '$APP/api/build'"
as_yekola "cd '$RELEASE' && npm ci --omit=dev --no-audit --no-fund"
# Lancer une commande ace de la nouvelle version, avec les secrets
ace() { as_yekola "set -a && . '$API_ENV' && set +a && cd '$RELEASE' && node ace $*"; }

# 4. Base : sauvegarde d'abord, puis migrations et contenu
step "Sauvegarde avant migration"
if systemctl cat yekola-backup.service >/dev/null 2>&1 && [ -f /etc/yekola/backup.env ]; then
  systemctl start yekola-backup.service || fail "la sauvegarde a échoué : rien n'a été changé (journalctl -u yekola-backup)"
else
  read -r -p "Sauvegardes pas encore installées. Continuer sans sauvegarde ? (tape oui) " answer
  [ "$answer" = "oui" ] || fail "arrêté"
fi
step "Migrations"
ace "migration:run --force"
step "Contenu des cours"
# Sans --force : si des leçons devaient être dépubliées, on s'arrête ici et
# on lance la commande à la main pour voir la liste (docs/deploiement.md).
# (le contenu compilé est dans la nouvelle version, dossier content/)
ace "content:sync" \
  || fail "content:sync a refusé (dépublication ?). L'ancienne api tourne toujours."

# 5. Bascule, avec retour en arrière si la nouvelle version ne répond pas
step "Bascule sur la nouvelle api"
PREVIOUS="$(readlink -f "$CURRENT" || true)"
printf 'SENTRY_RELEASE=%s\n' "$SHA" > /etc/yekola/release.env
chmod 644 /etc/yekola/release.env
ln -sfn "$RELEASE" "$CURRENT"
systemctl restart yekola-api
healthy=0
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null http://127.0.0.1:3333/api/csrf-token; then
    healthy=1
    break
  fi
  sleep 1
done
if [ "$healthy" != 1 ]; then
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    ln -sfn "$PREVIOUS" "$CURRENT"
    printf 'SENTRY_RELEASE=%s\n' "$(basename "$PREVIOUS" | sed 's/^api-//')" > /etc/yekola/release.env
    systemctl restart yekola-api
    fail "la nouvelle api ne répond pas : retour à $(basename "$PREVIOUS") (journalctl -u yekola-api -n 50). Les migrations déjà faites restent : vérifier qu'elles sont compatibles."
  fi
  fail "la nouvelle api ne répond pas (journalctl -u yekola-api -n 50)"
fi
echo "api $SHA en ligne"

# 6. Front : les anciens fichiers restent 30 jours (les apps déjà ouvertes
# peuvent encore les demander), index.html et sw.js sont remplacés
step "Construction et publication du front"
as_yekola "cd '$APP/web' && npm ci --no-audit --no-fund && npm run build"
mkdir -p "$WWW"
rsync -a "$APP/web/dist/assets/" "$WWW/assets/"
rsync -a --exclude assets "$APP/web/dist/" "$WWW/"
find "$WWW/assets" -type f -mtime +30 -delete
chmod -R a+rX "$WWW"

# Ménage : on garde les dernières versions de l'api (retour en arrière rapide)
step "Ménage"
ls -1dt "$RELEASES"/api-* | tail -n +$((KEEP_RELEASES + 1)) | while read -r old; do
  if [ "$(readlink -f "$CURRENT")" != "$old" ]; then
    rm -rf "$old"
    echo "supprimé : $(basename "$old")"
  fi
done

step "Terminé : version $SHA"
echo "Vérifier depuis ton ordinateur : deploy/scripts/check.sh ton-domaine.example"
