#!/usr/bin/env bash
# Test de restauration, sur TON ordinateur (jamais sur le serveur) :
# 1. récupère la dernière sauvegarde (ou celle donnée en argument) ;
# 2. la déchiffre avec ta clé privée age (qui ne quitte jamais ton ordinateur) ;
# 3. la restaure dans une base TEMPORAIRE de ton PostgreSQL local ;
# 4. vérifie qu'on y retrouve les tables et des données ;
# 5. supprime la base temporaire.
# Rien n'est écrit en production. À faire au moins une fois par mois.
#
# Usage :
#   AGE_IDENTITY=~/chemin/age-identite.txt deploy/scripts/restore-test.sh
#   AGE_IDENTITY=… deploy/scripts/restore-test.sh yekola-2026-12-17T0215Z.dump.age
# Variables :
#   AGE_IDENTITY   clé privée age (obligatoire)
#   BACKUP_REMOTE  stockage rclone (par défaut stockage:yekola-sauvegardes),
#                  inutile si on donne un fichier local
#   PGHOST, PGPORT, PGUSER, PGPASSWORD : ton PostgreSQL local (droit CREATEDB)
set -euo pipefail

: "${AGE_IDENTITY:?donne le chemin de ta clé privée age : AGE_IDENTITY=…}"
REMOTE="${BACKUP_REMOTE:-stockage:yekola-sauvegardes}"
TMP_DIR="$(mktemp -d)"
TEST_DB="yekola_restore_test_$(date -u +%Y%m%d%H%M%S)"
CREATED=0

cleanup() {
  if [ "$CREATED" = 1 ]; then
    dropdb --if-exists "$TEST_DB" || echo "⚠️ base $TEST_DB à supprimer à la main (dropdb $TEST_DB)" >&2
  fi
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

# 1. La sauvegarde
if [ "$#" -ge 1 ] && [ -f "$1" ]; then
  FILE="$1"
else
  NAME="${1:-}"
  if [ -z "$NAME" ]; then
    NAME="$(rclone lsf "$REMOTE" --include 'yekola-*.dump.age' | sort | tail -n 1)"
  fi
  if [ -z "$NAME" ]; then
    echo "Aucune sauvegarde trouvée dans $REMOTE" >&2
    exit 1
  fi
  echo "Téléchargement de $NAME…"
  rclone copyto "$REMOTE/$NAME" "$TMP_DIR/$NAME"
  FILE="$TMP_DIR/$NAME"
fi
echo "Sauvegarde : $(basename "$FILE") ($(stat --format=%s "$FILE") octets)"

# 2 et 3. Déchiffrée en mémoire, restaurée dans une base temporaire
createdb "$TEST_DB"
CREATED=1
age --decrypt --identity "$AGE_IDENTITY" "$FILE" \
  | pg_restore --no-owner --no-privileges --exit-on-error --dbname="$TEST_DB"

# 4. Vérifications : tables présentes, migrations, données
count() { psql --dbname="$TEST_DB" --tuples-only --no-align --command "$1"; }
MISSING=0
for table in adonis_schema users courses levels lessons quiz_questions user_progress enrollments; do
  if [ "$(count "select to_regclass('public.$table') is not null")" != "t" ]; then
    echo "❌ table manquante : $table" >&2
    MISSING=1
  fi
done
if [ "$MISSING" = 1 ]; then
  exit 1
fi
MIGRATIONS="$(count 'select count(*) from adonis_schema')"
USERS="$(count 'select count(*) from users where is_guest = false')"
COURSES="$(count 'select count(*) from courses')"
LESSONS="$(count 'select count(*) from lessons')"
LAST="$(count 'select max(created_at) from users')"
echo "Migrations : $MIGRATIONS · comptes : $USERS · cours : $COURSES · leçons : $LESSONS"
echo "Dernier compte créé : ${LAST:-aucun}"
if [ "$MIGRATIONS" -lt 1 ] || [ "$COURSES" -lt 1 ] || [ "$LESSONS" -lt 1 ]; then
  echo "❌ sauvegarde sans contenu : à examiner" >&2
  exit 1
fi
echo "✅ Restauration réussie (base temporaire supprimée à la fin)"
