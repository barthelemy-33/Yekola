#!/usr/bin/env bash
# Vérifications de la production, depuis TON ordinateur (rien n'est modifié,
# sauf une tentative de connexion ratée qui compte dans les limites) :
#   deploy/scripts/check.sh ton-domaine.example [ip-du-serveur]
#
# Contrôle : HTTPS et redirection, en-têtes de sécurité, cookie de session
# sécurisé, CSRF, retour de Google sur le vrai domaine, ancien front (426),
# cache du front ; avec l'IP : api et PostgreSQL fermés depuis Internet,
# SSH sans mot de passe.
set -uo pipefail

DOMAIN="${1:?usage : check.sh ton-domaine.example [ip-du-serveur]}"
IP="${2:-}"
BASE="https://$DOMAIN"
JAR="$(mktemp)"
BODY="$(mktemp)"
trap 'rm -f "$JAR" "$BODY"' EXIT
FAILED=0

ok() { printf '✅ %s\n' "$*"; }
ko() { printf '❌ %s\n' "$*"; FAILED=1; }
info() { printf 'ℹ️  %s\n' "$*"; }
# En-têtes d'une réponse (sans suivre les redirections), en minuscules
headers() { curl -sS -o /dev/null -D - --max-time 15 "$@" | tr -d '\r' | tr '[:upper:]' '[:lower:]'; }
header() { grep -i "^$1:" | head -n 1 | cut -d' ' -f2-; }

# 1. HTTPS
status="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "http://$DOMAIN/")"
location="$(headers "http://$DOMAIN/" | header location)"
if [[ "$status" =~ ^30[178]$ ]] && [[ "$location" == "https://${DOMAIN,,}/"* ]]; then
  ok "http:// renvoie vers https:// ($status)"
else
  ko "http:// devrait renvoyer vers https:// (reçu $status, location : ${location:-aucune})"
fi
front="$(headers "$BASE/")"
if echo "$front" | grep -q '^http/[0-9.]* 200'; then ok "page d'accueil en HTTPS (200)"; else ko "page d'accueil : pas de 200 en HTTPS"; fi
if echo "$front" | header strict-transport-security | grep -q 'max-age=[1-9]'; then ok "HSTS présent"; else ko "HSTS absent"; fi
if echo "$front" | grep -q '^server:'; then ko "l'en-tête Server est visible"; else ok "en-tête Server caché"; fi

# 2. Cookie de session et CSRF
csrf_headers="$(curl -sS -o "$BODY" -D - -c "$JAR" --max-time 15 "$BASE/api/csrf-token" | tr -d '\r')"
cookie="$(echo "$csrf_headers" | grep -i '^set-cookie: yekola_session=' | head -n 1)"
if [ -z "$cookie" ]; then
  ko "pas de cookie yekola_session sur /api/csrf-token"
else
  for flag in Secure HttpOnly 'SameSite=Lax'; do
    if echo "$cookie" | grep -qi "; *$flag"; then ok "cookie de session : $flag"; else ko "cookie de session sans $flag"; fi
  done
fi
token="$(sed -n 's/.*"token":"\([^"]*\)".*/\1/p' "$BODY")"
[ -n "$token" ] && ok "token CSRF reçu" || ko "pas de token CSRF dans /api/csrf-token"

no_token="$(curl -sS -o "$BODY" -w '%{http_code}' -b "$JAR" -c "$JAR" --max-time 15 \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  -d '{"email":"verification@exemple.invalid","password":"pas-le-bon"}' "$BASE/api/auth/login")"
if [ "$no_token" = 403 ] && grep -q 'E_BAD_CSRF_TOKEN' "$BODY"; then
  ok "CSRF : requête sans token refusée (403)"
else
  ko "CSRF : une requête sans token devrait être refusée (reçu $no_token)"
fi
with_token="$(curl -sS -o "$BODY" -w '%{http_code}' -b "$JAR" -c "$JAR" --max-time 15 \
  -H 'Content-Type: application/json' -H 'Accept: application/json' -H "X-CSRF-TOKEN: $token" \
  -d '{"email":"verification@exemple.invalid","password":"pas-le-bon"}' "$BASE/api/auth/login")"
if [ "$with_token" = 400 ]; then
  ok "CSRF : avec le token, la requête passe (mauvais identifiants : 400)"
else
  ko "CSRF : avec le token, attendu 400 (identifiants faux), reçu $with_token"
fi

# 3. Connexion Google : retour sur le vrai domaine
google="$(headers -b "$JAR" -c "$JAR" "$BASE/api/auth/google/redirect")"
glocation="$(echo "$google" | header location)"
if [[ "$glocation" == https://accounts.google.com/* ]]; then
  redirect="$(echo "$glocation" | sed -n 's/.*[?&]redirect_uri=\([^&]*\).*/\1/p' | sed 's/%3a/:/g; s/%2f/\//g')"
  if [ "$redirect" = "https://${DOMAIN,,}/api/auth/google/callback" ]; then
    ok "Google : retour sur $redirect"
  else
    ko "Google : retour sur « $redirect » au lieu de https://$DOMAIN/api/auth/google/callback"
  fi
else
  # Désactivée : retour vers le front avec le code E_GOOGLE_DISABLED (en minuscules ici)
  if [[ "$glocation" == *e_google_disabled* ]]; then
    info "connexion Google désactivée (GOOGLE_CLIENT_ID vide)"
  else
    ko "Google : redirection inattendue (${glocation:-aucune})"
  fi
fi

# 4. Ancien front (app installée trop vieille) : 426
old="$(curl -sS -o "$BODY" -w '%{http_code}' --max-time 15 -H 'X-Yekola-Client: 0' -H 'Accept: application/json' "$BASE/api/courses")"
if [ "$old" = 426 ] && grep -q 'E_CLIENT_OUTDATED' "$BODY"; then ok "ancien front : 426 E_CLIENT_OUTDATED"; else ko "ancien front : attendu 426, reçu $old"; fi

# 5. Cache du front (sinon l'app installée ne se met jamais à jour)
for path in / /sw.js /manifest.webmanifest; do
  cache="$(headers "$BASE$path" | header cache-control)"
  if echo "$cache" | grep -q 'no-cache'; then ok "$path : no-cache"; else ko "$path : Cache-Control « ${cache:-absent} » (attendu no-cache)"; fi
done
asset="$(curl -sS --max-time 15 "$BASE/" | grep -o '/assets/[^"]*\.js' | head -n 1)"
if [ -n "$asset" ]; then
  cache="$(headers "$BASE$asset" | header cache-control)"
  if echo "$cache" | grep -q 'immutable'; then ok "fichiers /assets : gardés un an (immutable)"; else ko "$asset : Cache-Control « ${cache:-absent} »"; fi
fi
spa="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "$BASE/profil")"
[ "$spa" = 200 ] && ok "adresse de l'app (/profil) : 200" || ko "/profil : reçu $spa (try_files ?)"

# 6. Depuis Internet : seuls 80, 443 et SSH répondent
if [ -n "$IP" ]; then
  for port in 3333 5432; do
    if timeout 5 bash -c "exec 3<>/dev/tcp/$IP/$port" 2>/dev/null; then ko "port $port ouvert depuis Internet"; else ok "port $port fermé depuis Internet"; fi
  done
  ssh_out="$(ssh -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive \
    -o StrictHostKeyChecking=accept-new -o ConnectTimeout=8 verification@"$IP" true 2>&1 || true)"
  if echo "$ssh_out" | grep -q 'Permission denied (publickey)'; then
    ok "SSH : mots de passe refusés (clé seulement)"
  else
    ko "SSH : les mots de passe ne semblent pas refusés (« $(echo "$ssh_out" | tail -n 1) »)"
  fi
else
  info "donne l'IP du serveur en 2e argument pour vérifier les ports et SSH"
fi

echo
if [ "$FAILED" = 0 ]; then echo "Tout est bon."; else echo "Des points sont à corriger (❌ ci-dessus)."; exit 1; fi
