#!/usr/bin/env bash
# Sauvegarde de la base Yekola : dump PostgreSQL, chiffré avec age (clé
# publique seulement), envoyé hors du serveur avec rclone, puis effacé du
# serveur. Les sauvegardes de plus de BACKUP_RETENTION_DAYS jours sont
# effacées du stockage.
#
# Lancé chaque jour par yekola-backup.timer (utilisateur yekola). Variables :
# /etc/yekola/api.env (DB_*) et /etc/yekola/backup.env (BACKUP_*).
#
# Le serveur ne peut PAS relire ses sauvegardes : la clé privée age reste chez
# toi. Restauration et test de restauration : deploy/scripts/restore-test.sh
# et docs/deploiement.md (« Sauvegardes »).
set -euo pipefail

: "${DB_HOST:?}" "${DB_PORT:?}" "${DB_USER:?}" "${DB_PASSWORD:?}" "${DB_DATABASE:?}"
: "${BACKUP_AGE_RECIPIENT:?clé publique age manquante (backup.env)}"
: "${BACKUP_REMOTE:?destination rclone manquante (backup.env)}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-90}"

case "$BACKUP_AGE_RECIPIENT" in
  age1*) ;;
  *) echo "BACKUP_AGE_RECIPIENT doit être une clé publique age (age1…)" >&2; exit 1 ;;
esac

WORK_DIR="${BACKUP_WORK_DIR:-/var/lib/yekola/backup}"
mkdir -p "$WORK_DIR"
STAMP="$(date -u +%Y-%m-%dT%H%MZ)"
FILE="$WORK_DIR/yekola-$STAMP.dump.age"

# Le fichier local est effacé dans tous les cas (réussite ou échec)
cleanup() { rm -f "$FILE"; }
trap cleanup EXIT

# Le dump ne touche jamais le disque en clair : il passe directement dans age
PGPASSWORD="$DB_PASSWORD" pg_dump \
  --host="$DB_HOST" --port="$DB_PORT" --username="$DB_USER" \
  --format=custom --no-owner --no-privileges "$DB_DATABASE" \
  | age --encrypt --recipient "$BACKUP_AGE_RECIPIENT" --output "$FILE"

# Un dump vide ou presque veut dire que quelque chose a raté
SIZE="$(stat --format=%s "$FILE")"
if [ "$SIZE" -lt 1024 ]; then
  echo "Sauvegarde anormalement petite ($SIZE octets) : rien n'est envoyé" >&2
  exit 1
fi

rclone copyto "$FILE" "$BACKUP_REMOTE/$(basename "$FILE")" --retries 3
rclone delete "$BACKUP_REMOTE" --min-age "${RETENTION_DAYS}d" --include "yekola-*.dump.age"

echo "Sauvegarde envoyée : $(basename "$FILE") ($SIZE octets) ; plus de $RETENTION_DAYS jours effacées"
