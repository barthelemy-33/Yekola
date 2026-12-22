# Mise en ligne de Yekola

Guide pas à pas pour mettre Yekola en production sur un petit serveur, puis le
mettre à jour, le surveiller et restaurer la base. Tout ce qui se lance sur le
serveur est écrit ici : rien n'est fait à ta place.

Domaine de production : **yekolaapp.com** (acheté chez Cloudflare, qui gère
aussi le DNS). Retour de Google : `https://yekolaapp.com/api/auth/google/callback`.

Dans les commandes, remplace :

- `IP_DU_SERVEUR` par l'adresse IP du serveur ;
- `ton-admin` par le nom de ton utilisateur d'administration sur le serveur.

## 0. Vue d'ensemble

```
Internet ──443──▶ Caddy (HTTPS automatique)
                   ├── /api/*  ──▶ api AdonisJS (127.0.0.1:3333, utilisateur yekola)
                   │                  └──▶ PostgreSQL (127.0.0.1:5432)
                   └── le reste ──▶ /srv/yekola/www (app web construite)

Chaque nuit : sauvegarde chiffrée ──▶ stockage externe (autre service)
              nettoyage des invités (30 jours) et des limites anti-abus (IP)
```

Le dossier `deploy/` du dépôt contient des **modèles** :

| Fichier | Rôle |
| --- | --- |
| `caddy/Caddyfile` | HTTPS, en-têtes de sécurité, `/api` vers l'api, cache du front |
| `systemd/yekola-api.service` | l'api, avec les protections de systemd |
| `systemd/yekola-guests-prune.*` | chaque nuit : invités inactifs depuis 30 jours supprimés |
| `systemd/yekola-rate-limits-prune.*` | chaque nuit : lignes périmées des limites anti-abus (adresses IP) effacées |
| `systemd/yekola-backup.*` | chaque nuit : sauvegarde chiffrée envoyée hors du serveur |
| `env/api.env.example` | modèle des secrets de l'api (**sans** secret) |
| `env/backup.env.example` | modèle du réglage des sauvegardes |
| `env/web.env.example` | variables publiques du build du front |
| `scripts/deploy.sh` | mise à jour (sur le serveur) |
| `scripts/ace.sh` | une commande ace en production (sur le serveur) |
| `scripts/backup.sh` | la sauvegarde (lancée par systemd) |
| `scripts/restore-test.sh` | test de restauration (sur **ton ordinateur**) |
| `scripts/restore.sh` | vraie restauration (depuis **ton ordinateur**) |
| `scripts/check.sh` | vérifications de la production (depuis ton ordinateur) |

### Règles sur les secrets

- Aucun secret dans git. `.env.production`, `.env`, les clés et les sauvegardes
  sont ignorés (`.gitignore`), mais la règle reste : **tu saisis toi-même les
  secrets sur le serveur**, dans `/etc/yekola/api.env` et
  `/etc/yekola/backup.env`, avec `nano`.
- Jamais de secret copié depuis ton ordinateur, envoyé par chat, par email ou
  collé dans une capture.
- `APP_KEY` et `EMAIL_CODE_SECRET` sont **générées sur le serveur** (étape 6).
- Les secrets sont aussi rangés dans ton gestionnaire de mots de passe.

## 1. Les comptes à créer

| Service | Pour quoi | Coût (petit démarrage) | Quand |
| --- | --- | --- | --- |
| **Hetzner Cloud** | le serveur (Ubuntu 24.04, 2 vCPU, 4 Go : CX22 ou CPX11) | 4 à 6 €/mois | au début |
| **Cloudflare** (fait) | le domaine `yekolaapp.com` et son DNS ; l'adresse `contact@` (Email Routing) | ~10 $/an | fait |
| **Backblaze B2** (recommandé) ou Hetzner Storage Box | le stockage des sauvegardes, **hors du serveur** | B2 : quelques centimes/mois ; Storage Box : ~4 €/mois | avant l'étape 9 |
| **Brevo** | les emails (codes, avis de compte) | gratuit jusqu'à 300 emails/jour | avant l'étape 6 |
| **Google Cloud** | la connexion avec Google (facultatif) | gratuit | avant l'étape 6 |
| **Sentry** | le suivi des erreurs de l'api (facultatif) | gratuit (offre Developer) | quand tu veux |
| **GitHub** | le code (déjà fait) ; une clé de lecture pour le serveur | gratuit | étape 5 |
| **Gestionnaire de mots de passe** (Bitwarden…) | secrets et clé privée des sauvegardes | gratuit | **avant tout** |
| UptimeRobot (facultatif) | être prévenu si le site tombe | gratuit | à la fin |

Total : **environ 6 à 12 € par mois**, plus le domaine.

Pourquoi un stockage chez un **autre** service que le serveur : si le compte
Hetzner est bloqué ou le serveur détruit, les sauvegardes restent ailleurs.

Réglages à faire dans chaque compte :

- **Domaine (Cloudflare > yekolaapp.com > DNS > Records)** : deux
  enregistrements vers le serveur, `A yekolaapp.com → IP_DU_SERVEUR` et
  `A www → IP_DU_SERVEUR` (plus `AAAA` pour l'IPv6 du serveur).
  ⚠️ Mets-les en **« DNS only » (nuage gris)**, pas « Proxied » (nuage orange) :
  - Caddy doit recevoir les visites lui-même pour obtenir le certificat HTTPS ;
  - sinon l'api verrait l'adresse de Cloudflare au lieu de celle de l'élève
    (elle ne croit que Caddy, `trustProxy`), et tous les élèves partageraient
    les mêmes limites anti-abus.
- **Adresse de contact** : Cloudflare > Email > Email Routing, créer
  `contact@yekolaapp.com` qui renvoie vers ta boîte personnelle (gratuit).
  C'est l'adresse affichée dans l'app (`VITE_CONTACT_EMAIL`).
- **Brevo** : ajouter le domaine d'envoi et suivre les instructions (SPF, DKIM
  et DMARC dans le DNS) ; créer une **clé API** (Paramètres > SMTP & API).
- **Google Cloud** : projet « Yekola », écran de consentement OAuth (type
  externe, nom, logo, adresse de contact, liens vers `/confidentialite` et
  `/conditions`), puis Identifiants > ID client OAuth > Application Web, avec
  comme URI de redirection autorisée, **exactement** :
  `https://yekolaapp.com/api/auth/google/callback`.
- **Sentry** : projet de type Node.js ; garder le **DSN**. Dans les réglages du
  projet, laisser « Data Scrubber » activé (protection en plus de la nôtre).
- **Backblaze B2** : un bucket **privé** `yekola-sauvegardes`, une clé
  d'application limitée à ce bucket.

## 2. Sur ton ordinateur, avant tout

1. **Une clé SSH** (ta « clé de porte » pour entrer sur le serveur) :

   ```bash
   ls ~/.ssh/id_ed25519.pub      # si le fichier existe déjà, garde-le et passe au point suivant
   ssh-keygen -t ed25519 -C "yekola-admin" -f ~/.ssh/id_ed25519
   ```

   - Quand il demande une **phrase de passe**, mets-en une (longue, rangée dans
     ton gestionnaire de mots de passe) : si ton ordinateur est volé, la clé
     seule ne suffit pas.
   - Deux fichiers sont créés : `~/.ssh/id_ed25519` (**privée**, ne la
     montre et ne la copie jamais) et `~/.ssh/id_ed25519.pub` (**publique**).
   - Pour ne pas retaper la phrase à chaque fois : `ssh-add ~/.ssh/id_ed25519`.
   - Afficher la clé publique, à coller dans Hetzner (Sécurité > Clés SSH >
     Ajouter, nom « ordinateur-yekola ») : `cat ~/.ssh/id_ed25519.pub`. Elle
     commence par `ssh-ed25519 AAAA…` et tient sur une seule ligne.
   - Sauvegarde le fichier privé (et sa phrase) dans ton gestionnaire de mots
     de passe : sans lui, tu ne peux plus entrer sur le serveur (Hetzner
     permet quand même de reprendre la main par sa console).
2. La clé des sauvegardes (outil `age`, `sudo apt install age`) :

   ```bash
   age-keygen -o age-identite.txt
   ```

   La commande affiche la **clé publique** (`age1…`) : c'est elle qui ira sur
   le serveur. Le fichier `age-identite.txt` est la **clé privée** : elle seule
   permet de relire les sauvegardes.
   - Range-la dans ton gestionnaire de mots de passe **et** sur un support à
     part (clé USB ou papier rangé ailleurs).
   - Elle ne va **jamais** sur le serveur ni dans git. Sans elle, les
     sauvegardes sont illisibles, même pour nous.

## 3. Sécurité du serveur, pas à pas

À faire **avant** d'installer Yekola. Système : Ubuntu 24.04 LTS.

1. **Créer le serveur** dans Hetzner avec ta clé SSH publique. Ajouter un
   **pare-feu Hetzner** (Cloud Firewall) : entrées permises seulement sur 22
   (SSH), 80 et 443 (TCP), et 443 (UDP, pour HTTP/3).
2. **Première connexion** (`ssh root@IP_DU_SERVEUR`), mises à jour :

   ```bash
   apt update && apt full-upgrade -y
   timedatectl set-timezone UTC
   ```

3. **Ton utilisateur d'administration** (on n'utilise plus root ensuite) :

   ```bash
   adduser ton-admin                 # choisis un long mot de passe (pour sudo)
   usermod -aG sudo ton-admin
   rsync --archive --chown=ton-admin:ton-admin ~/.ssh /home/ton-admin
   ```

   Dans **un autre terminal**, vérifie : `ssh ton-admin@IP_DU_SERVEUR`, puis
   `sudo whoami` doit répondre `root`.
4. **SSH : clé seulement, pas de root.** Crée
   `/etc/ssh/sshd_config.d/10-yekola.conf` :

   ```
   PermitRootLogin no
   PasswordAuthentication no
   KbdInteractiveAuthentication no
   PubkeyAuthentication yes
   MaxAuthTries 3
   AllowUsers ton-admin
   X11Forwarding no
   ```

   puis `sudo sshd -t && sudo systemctl reload ssh`. **Sans fermer ta
   session**, ouvre-en une nouvelle pour vérifier que tu entres toujours.
5. **Pare-feu sur le serveur** (en plus de celui d'Hetzner) :

   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow OpenSSH
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 443/udp
   sudo ufw enable
   ```

6. **Mises à jour de sécurité automatiques** :

   ```bash
   sudo apt install -y unattended-upgrades
   sudo dpkg-reconfigure -plow unattended-upgrades
   ```

   Dans `/etc/apt/apt.conf.d/50unattended-upgrades`, activer
   `Unattended-Upgrade::Automatic-Reboot "true";` et
   `Unattended-Upgrade::Automatic-Reboot-Time "04:30";`.
7. **fail2ban** (bloque les robots qui essaient SSH en boucle) :
   `sudo apt install -y fail2ban` (la protection SSH est active par défaut ;
   vérifier avec `sudo fail2ban-client status sshd`).
8. **Mémoire d'échange** (évite un arrêt si la mémoire manque pendant un build) :

   ```bash
   sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
   sudo mkswap /swapfile && sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   ```

## 4. Installer les logiciels

```bash
# Outils
sudo apt install -y git rsync curl age rclone postgresql

# Node.js 22 (LTS)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Caddy (dépôt officiel) : voir https://caddyserver.com/docs/install#debian-ubuntu-raspbian
```

**Utilisateur système `yekola`** (fait tourner l'api, sans mot de passe ni
connexion) et dossiers :

```bash
sudo useradd --system --create-home --home-dir /var/lib/yekola --shell /usr/sbin/nologin yekola
sudo mkdir -p /srv/yekola/releases /srv/yekola/www /etc/yekola /var/lib/yekola/backup
sudo chown -R yekola:yekola /srv/yekola /var/lib/yekola
sudo chmod 750 /etc/yekola && sudo chown root:yekola /etc/yekola
```

**PostgreSQL** : il n'écoute qu'en local par défaut (vérifier
`listen_addresses` = `localhost` dans `/etc/postgresql/*/main/postgresql.conf`).
Mot de passe de la base, généré sur le serveur :

```bash
openssl rand -base64 32          # à noter dans le gestionnaire de mots de passe
sudo -u postgres createuser --pwprompt yekola
sudo -u postgres createdb --owner=yekola yekola
```

## 5. Le code

Une **clé de lecture seule** pour que le serveur récupère le code :

```bash
sudo -u yekola -H mkdir -p -m 700 /var/lib/yekola/.ssh
sudo -u yekola -H ssh-keygen -t ed25519 -N '' -f /var/lib/yekola/.ssh/id_ed25519 -C "serveur-yekola"
sudo cat /var/lib/yekola/.ssh/id_ed25519.pub
```

Sur GitHub : dépôt > Settings > Deploy keys > Add (lecture seule, sans
« Allow write access »). Puis :

```bash
sudo -u yekola -H git clone git@github.com:<ton-compte>/Yekola.git /srv/yekola/app
```

## 6. Les secrets (tu les saisis toi-même)

**Api** : crée le fichier vide avec les bons droits, puis remplis-le en suivant
le modèle `deploy/env/api.env.example` :

```bash
sudo install -m 640 -o root -g yekola /dev/null /etc/yekola/api.env
sudo nano /etc/yekola/api.env
```

- `APP_KEY` et `EMAIL_CODE_SECRET` : générées **ici, sur le serveur**, une
  commande pour chacune (deux valeurs différentes) :

  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
  ```

  Jamais celles de ton ordinateur. Changer `APP_KEY` plus tard déconnecte tout
  le monde.
- `DB_PASSWORD` : celui de l'étape 4. `BREVO_API_KEY` : la clé Brevo.
- Google (facultatif) : `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`.
- Sentry (facultatif) : `SENTRY_DSN`.

Le serveur **refuse de démarrer** si la configuration n'est pas sûre :
`APP_URL` sans `https://`, `HOST` autre que `127.0.0.1`, emails autres que
Brevo, clés trop courtes ou identiques, sessions ou limites en mémoire, retour
de Google sur un autre domaine que `APP_URL` (`api/app/services/env_rules.ts`).

**Front** : `sudo -u yekola nano /srv/yekola/app/web/.env.production` d'après
`deploy/env/web.env.example` (adresse de contact ; rien de secret).

## 7. Caddy (HTTPS)

Le DNS doit déjà pointer vers le serveur (étape 1), sinon le certificat
HTTPS ne peut pas être obtenu.

```bash
sudo cp /srv/yekola/app/deploy/caddy/Caddyfile /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Caddy ne garde **pas** de journal des accès (il contiendrait les adresses IP
des élèves) : seulement ses erreurs, dans `journalctl -u caddy`.

## 8. Services et tâches planifiées

```bash
sudo cp /srv/yekola/app/deploy/systemd/yekola-* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable yekola-api
sudo systemctl enable --now yekola-guests-prune.timer yekola-rate-limits-prune.timer
systemctl list-timers 'yekola-*'
```

L'api démarre au premier déploiement (étape 10).

## 9. Sauvegardes : chiffrées, hors du serveur

Principe :

- chaque nuit, `pg_dump` de la base passe **directement** dans `age` avec la
  **clé publique** : la sauvegarde n'existe jamais en clair sur le disque ;
- le fichier chiffré part sur le stockage externe (`rclone`), puis est effacé
  du serveur ;
- les sauvegardes de plus de 90 jours sont effacées du stockage (la page
  Confidentialité dit « 3 mois au plus ») ;
- le serveur **ne peut pas relire** ses sauvegardes : la clé privée est chez
  toi seulement. Un pirate qui prendrait le serveur ne pourrait pas lire les
  anciennes sauvegardes.

Mise en place :

1. Connecter le stockage, en tant que `yekola` :
   `sudo -u yekola -H rclone config` → nouveau « remote » nommé `stockage`
   (type `b2` pour Backblaze, avec la clé d'application ; ou `sftp` pour une
   Storage Box). Vérifier : `sudo -u yekola -H rclone lsd stockage:`.
2. Le réglage, d'après `deploy/env/backup.env.example` :

   ```bash
   sudo install -m 640 -o root -g yekola /dev/null /etc/yekola/backup.env
   sudo nano /etc/yekola/backup.env     # BACKUP_AGE_RECIPIENT=age1… (clé PUBLIQUE)
   ```

3. Activer et essayer :

   ```bash
   sudo systemctl enable --now yekola-backup.timer
   sudo systemctl start yekola-backup && journalctl -u yekola-backup -n 20
   sudo -u yekola -H rclone ls stockage:yekola-sauvegardes
   ```

### Test de restauration (au moins une fois par mois, et après chaque changement)

Une sauvegarde qu'on n'a jamais restaurée ne compte pas. Le test se fait **sur
ton ordinateur** : la clé privée ne quitte jamais ton ordinateur, et la
production n'est pas touchée.

1. Sur ton ordinateur : `age`, `rclone` et les outils PostgreSQL
   (`pg_restore`, `psql`, `createdb`). Configure `rclone` avec un remote
   `stockage` qui ne peut que **lire** le bucket (une clé d'application B2 en
   lecture seule).
2. Un rôle PostgreSQL local qui peut créer des bases, une seule fois :
   `sudo -u postgres createuser --createdb --pwprompt yekola_restauration`.
3. Le test :

   ```bash
   PGHOST=localhost PGUSER=yekola_restauration PGPASSWORD=… \
   AGE_IDENTITY=~/chemin/age-identite.txt \
   deploy/scripts/restore-test.sh
   ```

   Il télécharge la dernière sauvegarde, la déchiffre, la restaure dans une
   base **temporaire**, vérifie les tables et compte les comptes, cours et
   leçons, puis supprime la base temporaire. Résultat attendu :
   `✅ Restauration réussie`. Pour tester une sauvegarde précise, donne son nom
   (ou un fichier local) en argument.
4. Note la date du test (par exemple dans ce fichier ou ton agenda).

### Vraie restauration (base perdue ou abîmée)

1. Faire d'abord le **test** ci-dessus avec la sauvegarde choisie.
2. Depuis ton ordinateur :

   ```bash
   AGE_IDENTITY=~/chemin/age-identite.txt \
   deploy/scripts/restore.sh ton-admin@IP_DU_SERVEUR [nom-de-la-sauvegarde]
   ```

   Le script demande de taper `RESTAURER`. Il déchiffre la sauvegarde **sur
   ton ordinateur**, l'envoie par SSH dans ton dossier sur le serveur (droits
   600), arrête l'api, remplace la base, efface le fichier et relance l'api.
3. Tout ce qui a été fait depuis l'heure de la sauvegarde est perdu : prévenir
   les élèves si besoin.
4. Relancer `deploy/scripts/check.sh` (étape 11).

## 10. Premier déploiement, puis mises à jour

```bash
sudo /srv/yekola/app/deploy/scripts/deploy.sh          # branche main
```

Le script :

1. vérifie les secrets (fichier présent, droits `640 root:yekola`, plus de
   `<À REMPLIR`) ;
2. récupère le code (avance rapide seulement, refuse si des fichiers ont été
   modifiés à la main sur le serveur) ;
3. construit l'api dans `/srv/yekola/releases/api-<commit>`, **pendant que
   l'ancienne version tourne** ;
4. **sauvegarde la base**, puis lance les migrations et `content:sync` (qui
   s'arrête si des leçons devaient être dépubliées : la lancer alors à la main
   avec `sudo deploy/scripts/ace.sh content:sync` pour voir la liste) ;
5. bascule sur la nouvelle version, et **revient à l'ancienne** si elle ne
   répond pas en 30 secondes ;
6. construit et publie le front (l'api d'abord : elle reste compatible avec
   l'ancien front des apps installées) ; les anciens fichiers du front restent
   30 jours pour les apps encore ouvertes ;
7. garde les 5 dernières versions de l'api.

Revenir à la version précédente à la main :

```bash
ls -1dt /srv/yekola/releases/api-*
sudo ln -sfn /srv/yekola/releases/api-<ancienne> /srv/yekola/current-api
sudo systemctl restart yekola-api
```

(Une migration déjà faite n'est pas annulée : nos migrations ajoutent sans
retirer, voir « Compatibilité front / api » dans CLAUDE.md.)

Une commande ace en production : `sudo /srv/yekola/app/deploy/scripts/ace.sh migration:status`.

## 11. Vérifications de la production

Depuis **ton ordinateur**, après chaque déploiement :

```bash
deploy/scripts/check.sh yekolaapp.com IP_DU_SERVEUR
```

Il vérifie, sans rien modifier :

- `http://` renvoie vers `https://`, HSTS présent, en-tête `Server` caché ;
- **cookie de session sécurisé** : `Secure`, `HttpOnly`, `SameSite=Lax` ;
- **CSRF** : une requête sans token est refusée (403), avec le token elle
  passe ;
- **retour de Google sur le vrai domaine** :
  `https://yekolaapp.com/api/auth/google/callback` (ou « Google
  désactivé ») ;
- un ancien front reçoit `426 E_CLIENT_OUTDATED` ;
- cache du front : `index.html`, `sw.js` et le manifeste en `no-cache`,
  `/assets` gardés un an ;
- avec l'IP : ports 3333 (api) et 5432 (PostgreSQL) **fermés** depuis
  Internet, SSH **refuse les mots de passe**.

**`APP_KEY` générée sur le serveur** : sans jamais montrer la clé, compare son
empreinte sur le serveur et sur ton ordinateur ; elles doivent être
**différentes** :

```bash
# sur le serveur
sudo grep '^APP_KEY=' /etc/yekola/api.env | cut -d= -f2- | tr -d '\n' | sha256sum | cut -c1-8
# sur ton ordinateur
grep '^APP_KEY=' api/.env | cut -d= -f2- | tr -d '\n' | sha256sum | cut -c1-8
```

**Sentry** (si activé) : `sudo /srv/yekola/app/deploy/scripts/ace.sh sentry:test`
envoie une fausse erreur qui contient un faux email, une fausse IP et une
fausse valeur SQL. Dans Sentry, elle doit apparaître avec `[email]`, `[ip]`
et `[valeur]` à la place, sans section « Request », « User » ni
« Breadcrumbs ».

## 12. Surveiller et entretenir

- Journaux : `journalctl -u yekola-api -f`, `journalctl -u caddy`,
  `journalctl -u yekola-backup -n 30`.
- Tâches : `systemctl list-timers 'yekola-*'` (dernière et prochaine exécution).
- Disque : `df -h` (alerte vers 80 %).
- UptimeRobot (facultatif) : surveiller `https://yekolaapp.com/api/csrf-token`.
- Chaque mois : test de restauration (étape 9), `sudo apt list --upgradable`,
  et un coup d'œil aux alertes Dependabot (ci-dessous).

## 13. Alertes Dependabot : lesquelles comptent

Trier chaque alerte avec une question : **le paquet tourne-t-il en
production ?**

- Dépendance de l'**api** utilisée à l'exécution (`dependencies` de
  `api/package.json`) : **à corriger vite**, elle tourne sur le serveur.
- Dépendance du **front** qui finit dans le JavaScript envoyé au navigateur :
  **à corriger vite**.
- **Outil de build ou de test** (Vite, plugins, Playwright, ESLint…) : ne
  tourne que sur ta machine et pendant `npm run build`, avec nos propres
  fichiers ; **ne touche pas la production**. On corrige avec la mise à jour
  normale de l'outil, sans forcer.

État au 17 décembre 2026 (`npm audit`) :

- api : **aucune** alerte ;
- web : 4 alertes **modérées**, toutes dans la même chaîne
  `vite-plugin-pwa → workbox-build → glob / minimatch` : outils de **build**
  seulement (génération du service worker), avec nos propres fichiers. **Pas
  d'effet en production.** La seule correction proposée
  (`npm audit fix --force`) ferait revenir vite-plugin-pwa à une version plus
  ancienne et cassante : on attend une mise à jour de vite-plugin-pwa.

## 14. Avant d'ouvrir au public : ce qui doit être vrai

Les pages Confidentialité et Conditions ne doivent rien promettre de faux.
Points qui ne deviennent vrais qu'avec la mise en ligne :

- [ ] Hébergeur **nommé** dans la page Confidentialité (aujourd'hui : « Notre
      hébergeur »), avec le pays du serveur.
- [ ] HTTPS en place (Caddy, étape 7 ; vérifié par `check.sh`).
- [ ] Sauvegardes effacées après 3 mois au plus (étape 9 actives et testées).
- [ ] `guests:prune` chaque jour (étape 8).
- [ ] Nettoyage quotidien de `rate_limits` (étape 8) : l'adresse IP « utilisée
      peu de temps ».
- [ ] Éditeur du site et **adresse de contact** réelle (`VITE_CONTACT_EMAIL`,
      étape 6) ; une adresse que tu lis, pour répondre « dans un délai d'un
      mois ».
- [ ] Sentry : la page le décrit « quand il est activé » ; c'est vrai qu'il
      soit activé ou non.

Plus tard (hors MVP) : une politique de sécurité du contenu (CSP) pour le
front. Attention à l'aperçu des exercices : son `iframe srcdoc` hérite de la
CSP de la page, une règle trop stricte bloquerait le code des élèves.
