#!/usr/bin/env bash
# Lance une commande ace de l'api en production, avec ses secrets, en tant
# que yekola. Sur le serveur :
#   sudo /srv/yekola/app/deploy/scripts/ace.sh migration:status
#   sudo /srv/yekola/app/deploy/scripts/ace.sh content:sync --dry-run
#   sudo /srv/yekola/app/deploy/scripts/ace.sh guests:prune
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "à lancer avec sudo" >&2; exit 1; }
[ "$#" -ge 1 ] || { echo "usage : ace.sh <commande> [options]" >&2; exit 1; }
cd /srv/yekola/current-api
exec sudo -u yekola -H -- bash -c 'set -a && . /etc/yekola/api.env && set +a && exec node ace "$@"' ace "$@"
