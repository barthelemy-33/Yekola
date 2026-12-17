#!/usr/bin/env bash
# RESTAURATION EN PRODUCTION (perte ou corruption de la base). Sur TON
# ordinateur, jamais sur le serveur (la clé privée age ne va pas sur le serveur) :
#   AGE_IDENTITY=~/chemin/age-identite.txt deploy/scripts/restore.sh ton-admin@ip-du-serveur [sauvegarde]
#
# 1. récupère la sauvegarde (la dernière, ou celle donnée : nom ou fichier local) ;
# 2. la déchiffre sur ton ordinateur ;
# 3. l'envoie au serveur par SSH (canal chiffré), dans ton dossier, droits 600 ;
# 4. sur le serveur : arrête l'api, remplace la base, efface le fichier,
#    relance l'api.
# ⚠️ Tout ce qui a été fait depuis cette sauvegarde est perdu. Avant : faire
# d'abord le test (deploy/scripts/restore-test.sh) avec la même sauvegarde.
set -euo pipefail

: "${AGE_IDENTITY:?donne le chemin de ta clé privée age : AGE_IDENTITY=…}"
SERVER="${1:?usage : restore.sh ton-admin@ip-du-serveur [sauvegarde]}"
REMOTE="${BACKUP_REMOTE:-stockage:yekola-sauvegardes}"
TMP_DIR="$(mktemp -d)"
chmod 700 "$TMP_DIR"
trap 'rm -rf "$TMP_DIR"' EXIT

if [ "$#" -ge 2 ] && [ -f "$2" ]; then
  FILE="$2"
else
  NAME="${2:-}"
  if [ -z "$NAME" ]; then
    NAME="$(rclone lsf "$REMOTE" --include 'yekola-*.dump.age' | sort | tail -n 1)"
  fi
  [ -n "$NAME" ] || { echo "Aucune sauvegarde trouvée dans $REMOTE" >&2; exit 1; }
  rclone copyto "$REMOTE/$NAME" "$TMP_DIR/$NAME"
  FILE="$TMP_DIR/$NAME"
fi

echo "Sauvegarde choisie : $(basename "$FILE")"
echo "Serveur : $SERVER"
echo "⚠️ La base de production va être REMPLACÉE par cette sauvegarde."
read -r -p "Pour continuer, tape RESTAURER : " answer
[ "$answer" = "RESTAURER" ] || { echo "Arrêté, rien n'a changé."; exit 1; }

PLAIN="$TMP_DIR/yekola-restore.dump"
age --decrypt --identity "$AGE_IDENTITY" --output "$PLAIN" "$FILE"
# Vérifie que c'est bien un dump lisible avant de toucher au serveur
pg_restore --list "$PLAIN" >/dev/null

DEST="yekola-restore-$(date -u +%Y%m%d%H%M%S).dump"
scp -q "$PLAIN" "$SERVER:$DEST"
rm -f "$PLAIN"

# Sur le serveur (sudo demandera ton mot de passe d'administrateur)
ssh -t "$SERVER" "chmod 600 ~/$DEST && \
  sudo systemctl stop yekola-api && \
  sudo -u postgres pg_restore --clean --if-exists --no-owner --role=yekola \
    --exit-on-error --dbname=yekola < ~/$DEST; \
  status=\$?; shred -u ~/$DEST; sudo systemctl start yekola-api; \
  if [ \$status = 0 ]; then echo '✅ base restaurée, api relancée'; else echo '❌ restauration en erreur (voir ci-dessus)'; fi; \
  exit \$status"
