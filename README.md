# Yekola

Application d'apprentissage du numérique, par étapes, en français et en anglais.

- `api/` : AdonisJS + PostgreSQL
- `web/` : React + Vite + Tailwind CSS
- `docs/design.md` : document de design du front

## Lancer en développement

Il faut Node 24 et PostgreSQL (et Mailpit pour voir les emails).

```bash
# Terminal 1 : l'API sur http://localhost:3333
cd api
npm install
node ace migration:run
npm run dev

# Terminal 2 : le front sur http://localhost:5173
cd web
npm install
npm run dev
```

Ouvre http://localhost:5173. Le front appelle l'API par `/api` : Vite renvoie
ces requêtes vers le port 3333, donc tout est sur la même origine (cookies de
session sans CORS). La page http://localhost:5173/demo (développement
seulement) montre les couleurs, le thème, la langue et les animations.

## Vérifications du front

```bash
cd web
npm run typecheck
npm run lint
npm test
npm run build && npm run size   # JavaScript du premier chargement < 150 Ko gzip
```

## Tests de bout en bout (Playwright)

Ils sont à part de `npm test` et utilisent leur propre base, `yekola_e2e`,
remise à zéro à chaque lancement (jamais la base de dev `yekola`). Ils
utilisent Chrome installé sur la machine et lisent les codes reçus par email
dans Mailpit.

À faire une seule fois :

```bash
sudo -u postgres createdb -O yekola yekola_e2e
```

Puis, avec Mailpit lancé (`mailpit`) :

```bash
cd web
npm run test:e2e
```

Playwright démarre lui-même l'API (port 3334, base `yekola_e2e` remise à zéro
puis remplie avec le vrai contenu par `content:sync`) et le front (port 5174).
Les 4 parcours : inscription → onboarding → cours avec vérification de
l'email, mauvais mot de passe, mot de passe oublié, et catalogue → chemin du
cours (visiteur, puis élève inscrit au cours).
