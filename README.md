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
