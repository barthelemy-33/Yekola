# Yekola : document de design (MVP)

Court document de référence pour le front (`web/`). À valider avant F1.

## 1. Principes

- **Mobile d'abord** : écran de 360 px de large, une main, petit forfait
  internet. Le bureau est une version élargie, pas l'inverse.
- **Léger** : polices du système, logos et icônes en SVG, aucune image lourde.
  L'éditeur de code (CodeMirror) ne se charge que sur la page d'exercice.
- **Clair et encourageant** : une action principale par écran, des phrases
  courtes en tutoiement, comme dans les cours.
- **Accessible** : contrastes WCAG AA, zones tactiles d'au moins 44 px,
  focus visible au clavier, animations coupées si le téléphone demande moins
  de mouvement (`prefers-reduced-motion`).
- **Toujours un état** : chaque chargement a un squelette (formes grises),
  chaque erreur a un message traduit et un bouton « Réessayer ».
- **Nos propres icônes, jamais d'emoji** : un petit jeu d'icônes SVG dessiné
  pour Yekola (trait simple, 24 px, couleur du texte via `currentColor`, donc
  correct en clair comme en sombre). Seule exception : le « G » officiel sur
  le bouton Google, imposé par les règles de Google.
- **Encourager sans punir** : pas de vies, pas de monnaie virtuelle, pas de
  classement entre élèves. Une erreur au QCM se corrige en relisant et en
  réessayant.
- **Inspiré, jamais copié** : la structure (chemin de nœuds, navigation)
  s'inspire des applications d'apprentissage par étapes, mais aucun dessin,
  couleur, personnage, icône ni texte n'est repris. Yekola utilise son logo,
  ses couleurs, ses icônes et, plus tard, sa propre mascotte.

## 2. Couleurs

Trois couleurs de marque : **bleu `#1B86EE`**, **nuit `#12324F`**,
**jaune `#FFC72C`**.

### Règles de contraste (calculées)

| Combinaison                    | Contraste | Usage autorisé                                     |
| ------------------------------ | --------- | -------------------------------------------------- |
| nuit sur blanc                 | 13,2      | tout texte                                         |
| nuit sur jaune                 | 8,4       | tout texte (badges, mises en avant)                |
| blanc sur bleu `#1B86EE`       | 3,7       | **texte gras ≥ 19 px seulement** (boutons), icônes |
| blanc sur bleu foncé `#1270CC` | 5,0       | tout texte                                         |
| jaune sur blanc                | 1,6       | **jamais de texte** : fonds, étoiles, décor        |

Conséquence : les boutons principaux gardent le bleu de marque avec un texte
blanc en gras de 19 px ou plus. Les liens et petits textes bleus utilisent le
bleu foncé `#1270CC` en mode clair.

### Palettes, définies une seule fois

Les couleurs sont des variables CSS. Tailwind les utilise par leur nom
(`bg-surface`, `text-muted`…), jamais par leur valeur. Changer de thème ne
change que ces variables.

| Variable             | Rôle                               | Clair     | Sombre    |
| -------------------- | ---------------------------------- | --------- | --------- |
| `--color-bg`         | fond de page                       | `#F4F8FC` | `#0B1D2E` |
| `--color-surface`    | cartes, barres                     | `#FFFFFF` | `#12324F` |
| `--color-surface-2`  | survol, zones secondaires          | `#E9F1F9` | `#1A4166` |
| `--color-border`     | bordures, séparateurs              | `#D8E2EC` | `#24507A` |
| `--color-text`       | texte principal                    | `#12324F` | `#EAF2FB` |
| `--color-muted`      | texte secondaire                   | `#5B6B7B` | `#9FB3C8` |
| `--color-primary`    | boutons, nœuds ouverts             | `#1B86EE` | `#1B86EE` |
| `--color-on-primary` | texte sur bouton                   | `#FFFFFF` | `#FFFFFF` |
| `--color-link`       | liens, petit texte bleu            | `#1270CC` | `#5AAAF5` |
| `--color-accent`     | jaune : réussite, étoiles          | `#FFC72C` | `#FFC72C` |
| `--color-on-accent`  | texte sur jaune                    | `#12324F` | `#12324F` |
| `--color-success`    | bonne réponse, vérification passée | `#1A7F4B` | `#4CC38A` |
| `--color-error`      | mauvaise réponse, erreur           | `#C62828` | `#FF7A7A` |
| `--color-locked`     | nœuds verrouillés                  | `#A9B6C3` | `#4A6580` |

Tous les textes de ces palettes atteignent au moins 4,5:1 sur leur fond. Une
bonne ou mauvaise réponse n'est jamais indiquée **seulement** par la couleur :
il y a toujours aussi une icône (coche ou croix, en SVG) et un mot.

## 3. Thème clair, sombre ou automatique

- Par défaut : **automatique**, l'app suit le réglage du téléphone
  (`prefers-color-scheme`) et change en direct s'il change.
- Dans les réglages : **Clair / Sombre / Automatique**. Le choix est gardé
  sur l'appareil (`localStorage`, clé `yekola-theme`).
- Le thème est appliqué par un petit script dans `index.html`, **avant
  l'affichage** : pas de flash blanc en mode sombre au chargement.
- `<meta name="theme-color">` suit le thème (barre du navigateur).
- **Logo** : couleurs en mode clair, **blanc en mode sombre**.
- **Éditeur CodeMirror** : deux thèmes (clair et sombre) construits sur les
  mêmes variables, qui suivent le thème de l'app.
- **Aperçu de l'exercice** : la page de l'élève reste sur **fond blanc dans
  les deux thèmes**, comme dans un vrai navigateur, car c'est sa vraie page
  qu'il construit. Seul le cadre autour de l'aperçu suit le thème.

## 4. Logos (dans `web/public/`)

| Fichier proposé     | Usage                                          |
| ------------------- | ---------------------------------------------- |
| `logo-couleurs.svg` | en-tête et pages d'accueil, mode clair         |
| `logo-blanc.svg`    | en-tête et pages d'accueil, mode sombre        |
| `logo-encre.svg`    | une seule couleur : sur fond jaune, impression |
| `icone-y.svg`       | favicon, petit en-tête, base des icônes PWA    |

Les icônes de l'app installée (`icon-192.png`, `icon-512.png`, version
« maskable » avec le Y dans la zone sûre, `apple-touch-icon.png` pour iPhone)
sont produites à partir de `icone-y.svg` par `web/scripts/make_icons.mjs`
(Chrome de Playwright, à relancer si le logo change). Pas de mascotte pour
l'instant.

## 5. Typographie

- Texte : police du système (`system-ui, -apple-system, "Segoe UI", Roboto,
sans-serif`), 16 px minimum pour le texte courant.
- Code : police à chasse fixe du système (`ui-monospace, "Cascadia Mono",
"Roboto Mono", monospace`), 15 px dans l'éditeur.
- Titres en gras, peu de tailles : 24, 20 et 18 px.

## 6. Navigation et parcours

### Mise en page selon la largeur

| Largeur                  | Mise en page                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| téléphone (< 768 px)     | une colonne + **barre de navigation en bas**                        |
| tablette (768 à 1199 px) | menu à gauche (icônes seules) + contenu au centre                   |
| grand écran (≥ 1200 px)  | **3 colonnes** : menu à gauche, contenu au centre, panneau à droite |

- **Menu (gauche) / barre du bas** : les mêmes entrées, chacune avec son icône
  SVG **et** un libellé court (les icônes seules ne suffisent pas à un
  débutant) : **Mon cours** (chemin du cours en cours), **Cours** (catalogue),
  **Profil** (progression et réglages). L'admin a **Stats** en plus. Sur grand
  écran, le logo est en haut du menu.
- **Barre du bas (téléphone)** : 56 px de haut + la marge du bas des
  téléphones à encoche (`safe-area-inset-bottom`). L'entrée active est
  surlignée (`--color-surface-2`, icône et libellé en `--color-primary`).
  Elle disparaît dans une leçon, un QCM ou un exercice, pour laisser la place
  au contenu et au bouton « Continuer ».
- **Panneau de droite (grand écran)**, des cartes empilées :
  - visiteur : « Crée un compte pour garder ta progression », avec
    « Créer un compte » (bouton principal) et « Se connecter » (secondaire) ;
  - invité : « Ta progression n'est gardée que sur cet appareil », avec
    « Créer un profil » (bouton principal) et « Se connecter » (secondaire),
    qui reviennent ensuite à la page en cours (`?suite=`) ;
  - connecté : progression du cours (pourcentage, niveau en cours), carte
    « Ma série » (voir section 10), et « Vérifie ton email » tant que ce
    n'est pas fait ;
  - plus tard (Phase 4) : quête du jour (liée à l'objectif quotidien).

  Sur téléphone et tablette, ces cartes ne s'affichent pas à côté du chemin :
  la carte visiteur apparaît en haut du chemin, la série en une ligne
  (« 3 jours · 120 XP », vers le profil), les autres dans **Profil**.

### Parcours

```
Visiteur ─► Landing (explique Yekola, « Continuer » : compte invité)
   │          └─► compte invité (serveur) ─► Onboarding ─► choix d'un cours ─► 1re leçon
   │                 └─► « C'est le moment de créer ton profil » : Créer un profil / Plus tard
   │                        └─► (Plus tard) 2e leçon (2 au total, tous cours confondus),
   │                            puis compte obligatoire pour continuer
   └─► Inscription / Connexion (email ou Google)
          └─► Onboarding (4 questions, « Passer » possible)
                 └─► Catalogue ─► Chemin du cours ─► Leçon ─► QCM
                                        │                       └─► leçon suivante
                                        └─► Exercice de fin de niveau ─► niveau suivant
```

Le bandeau « Vérifie ton email » s'affiche en haut tant que l'email n'est pas
vérifié, sans bloquer l'apprentissage.

**Parcours d'entrée (invité)** :

- Le front lit `isGuest` et `guestLessonsLeft` dans `GET /api/auth/me`. Un
  invité passe les gardes comme un élève connecté (onboarding, cours,
  leçons), mais pas le bandeau « Vérifie ton email », ni la vérification de
  l'email, ni le nom, l'email et la déconnexion dans Profil.
- Le serveur compte une leçon dès qu'elle est ouverte ; le front ne propose
  le profil **qu'à la réussite d'une leçon** (80 %), jamais après un QCM raté
  ni pendant « Réessayer ». Écran de fin, à la place des boutons habituels :
  - encore une leçon d'essai : « C'est le moment de créer ton profil » avec
    « Créer un profil » et « Plus tard » (qui rend les boutons habituels) ;
  - plus de leçon d'essai : « Crée ton profil pour continuer » avec
    « Créer un profil », « J'ai déjà un compte » et « Retour au chemin ».
- Sur le chemin, sans leçon d'essai restante : les leçons jamais ouvertes et
  les exercices (jamais pour un invité) prennent le cadenas « profil
  nécessaire », avec les liens d'inscription et de connexion.
- Une leçon refusée par le serveur (`E_ACCOUNT_REQUIRED`) affiche son
  message avec les mêmes liens, qui ramènent ensuite à cette leçon.
- Inscription et connexion rassurent l'invité : ses leçons d'essai sont
  gardées (inscription) ou ajoutées à son compte (connexion).

## 7. Écrans

**Accueil (visiteur)** : logo, une phrase (« Apprends le développement web,
une petite leçon à la fois »), **choix de la langue** (Français / English,
préselectionné selon le navigateur), bouton principal « Continuer » (compte invité, 2 leçons d'essai, sans
phrase d'explication sous le bouton),
liens « Créer un compte » et « J'ai déjà un compte ». La langue choisie est gardée dans le navigateur et
envoyée à l'inscription (`locale`) et à la connexion Google (`?lang=`).

**Inscription / Connexion** : formulaire court, bouton « Continuer avec
Google », erreurs sous chaque champ. **Mot de passe oublié** : email, puis
saisie du code à 6 chiffres (6 cases, collage accepté) et nouveau mot de passe.

**Onboarding** : une question par écran, grandes cartes à toucher, barre de
progression, « Passer » toujours visible.
Plus tard : une petite icône SVG de notre style sur chaque réponse, jamais
d'emoji (leur aspect change selon le téléphone, et certains vieux Android
affichent un carré vide).

**Catalogue** : cours groupés par catégorie, carte par cours (titre, 3
niveaux, pourcentage si inscrit), bouton « Commencer » ou « Continuer ».

**Chemin d'un cours** : la colonne vertébrale de l'app.

Téléphone :

```
┌──────────────────────────────────┐
│ ┌──────────────────────────────┐ │
│ │ <  HTML · NIVEAU DÉBUTANT     │ │  ← bannière du niveau (--color-primary)
│ │    Les bases d'une page   [G] │ │  ← [G] = bouton Guide
│ └──────────────────────────────┘ │
│                                  │
│            ┌───────────┐         │
│            │ Commencer │         │  ← bulle au-dessus de la prochaine leçon
│            └─────┬─────┘         │
│               ((( * )))          │  ← prochaine leçon : plus grande, anneau
│          ( v )                   │
│      ( v )                       │     zigzag : chaque nœud décalé
│          ( o )                   │     à gauche ou à droite du centre
│               ( x )              │
│                   ( x )          │
│               [  E  ]            │  ← exercice de fin de niveau
│ ─────── Niveau intermédiaire ─── │  ← séparateur de niveau
│               ( x )              │
├──────────────────────────────────┤
│  [Mon cours]  [Cours]  [Profil]  │  ← barre du bas, icônes SVG + libellés
└──────────────────────────────────┘
Repères (icônes SVG dans l'app) : v terminé · * prochaine leçon ·
o ouvert · x verrouillé · E exercice · G guide · < retour
```

Grand écran : même chemin au centre (420 px de large au plus), menu à gauche,
panneau de droite (section 6).

1. **Bannière du niveau**, en haut du chemin, collée en haut de l'écran
   pendant le défilement : elle affiche le niveau **visible à l'écran** et
   change quand on passe au niveau suivant.
   - Ligne 1, petites capitales : flèche retour (vers le catalogue), cours et
     niveau (« HTML · NIVEAU DÉBUTANT »).
   - Ligne 2, en gras : le titre du niveau.
   - Bouton **Guide** (icône livre + « Guide », icône seule sur téléphone) :
     ouvre un panneau « Rappel du niveau » avec la liste des notions du niveau
     (titres des leçons, déjà fournis par l'API du parcours) et un lien vers
     l'introduction ou le rappel du niveau. Un vrai résumé rédigé par niveau
     pourra venir plus tard dans le contenu.
   - Fond `--color-primary`, texte `--color-on-primary` en gras (titre 20 px).
2. **Chemin de nœuds ronds en zigzag**
   - Nœuds de 64 px (80 px pour la prochaine leçon), espacés de 24 px.
   - Décalage horizontal qui suit un motif régulier (0, +40, +64, +40, 0,
     −40, −64, −40 px…) : le chemin serpente sans jamais sortir de l'écran.
   - Icône dans chaque nœud selon le type : étoile (leçon), livre
     (introduction ou rappel), drapeau sur un nœud plus large (exercice de fin
     de niveau).
   - États :

     | État                        | Aspect                                                                                      |
     | --------------------------- | ------------------------------------------------------------------------------------------- |
     | terminé                     | `--color-primary` plein, icône coche                                                        |
     | prochaine leçon             | plus grand, anneau `--color-accent`, bulle « Commencer »                                    |
     | ouvert (révision)           | `--color-primary`, icône du type                                                            |
     | verrouillé                  | `--color-locked`, icône cadenas                                                             |
     | exercice du niveau en cours | toujours ouvert (saut de niveau), bulle « Passer le test » si les leçons ne sont pas finies |
     | niveau sauté par test       | badge « Validé par test » dans le séparateur                                                |

   - **Bulle « Commencer »** au-dessus de la prochaine leçon (« Continuer »
     si la leçon a déjà été ouverte), avec une petite pointe vers le nœud.
     À l'ouverture de la page, le chemin défile jusqu'à elle : en douceur,
     ou **instantanément** si le téléphone demande moins de mouvement
     (`prefers-reduced-motion`).
   - **Toucher un nœud** ouvre une petite carte sous lui : titre de la leçon,
     nombre d'étapes, et « Commencer » ou « Réviser ». Sur un nœud verrouillé :
     « Termine d'abord la leçon précédente » (le message de l'API).
   - Nœuds en relief léger (ombre du bas d'une teinte plus foncée), qui
     s'enfoncent au toucher. Animations coupées avec `prefers-reduced-motion`.
   - Accessibilité : le chemin est une **liste** (`<ol>`) ; chaque nœud est un
     bouton avec un nom lisible (« Leçon 3, Les titres, terminée »), dans
     l'ordre des leçons, quel que soit le zigzag visuel.
3. **Visiteur (nouveau parcours d'entrée, après F4)** : les deux premières
   leçons sont ouvertes (la 2e après « Plus tard ») ; les autres nœuds sont
   verrouillés avec la carte « Crée un profil pour garder ta progression ».
   Les pages du chemin et de la leçon sont construites dès F3 et F4 pour
   s'afficher aussi sans compte.

**Leçon** : en-tête « Étape 2 sur 5 » + barre de progression, texte court,
blocs de code avec bouton « Copier », bouton « Continuer » fixé en bas, à
portée de pouce.

**QCM** : une question par écran, réponses en grandes cartes, bouton
« Valider ». Après correction par le serveur : score, chaque question avec
son icône (coche ou croix) et son explication, puis « Leçon suivante » (réussi, ≥ 80 %) ou
« Réessayer » et « Relire la leçon ».

**Exercice** :

```
┌──────────────────────────────┐
│ ←  Exercice : Ma page        │
│ [ Consigne ] [ Code ] [ Aperçu ]  ← onglets sur téléphone
├──────────────────────────────┤
│  <h1>Bonjour</h1>            │
│  ...                         │
├──────────────────────────────┤
│  <  >  /  "  =  {  }  ;  (  )│  ← barre de symboles
│        [ Vérifier ]          │
└──────────────────────────────┘
```

Sur grand écran, consigne, code et aperçu sont côte à côte. Après
vérification : score, liste des vérifications (libellés seulement) avec une
icône coche ou croix,
« Niveau suivant » si réussi (≥ 70 %).

**Réglages** (`/reglages`, lien depuis le profil, F6) : une page en cartes.
Profil (nom, objectif quotidien) ; apparence et sons (thème Clair / Sombre /
Automatique, langue, effets, sons, vibrations) ; email (état, changement,
vérification sur place) ; mot de passe (ou « Créer un mot de passe » pour
un compte Google, par code) ; Google (relier / délier) ; déconnexion ;
supprimer mon compte (bordure rouge, confirmation en deux temps). Chaque
action sensible s'ouvre dans sa carte, avec « Annuler ».

**Stats admin** (`/admin/stats`, entrée « Stats » du menu pour l'admin) :
une colonne de cartes sur téléphone, deux sur grand écran. Vue d'ensemble en
4 chiffres (2 × 2) ; inscriptions en barres verticales SVG maison (30 jours
ou 12 semaines, total et meilleur jour dessous ; un jour à 0 garde un trait) ;
invités ; cours (inscrits, barre de progression moyenne, terminés) ; listes
classées (abandons, QCM et questions les plus ratés : le taux en gros, les
essais en petit) ; réponses d'onboarding en barres horizontales, « Sans
réponse » à part. Classements à partir de 10 essais, « Peu de données » en
dessous. Pas de bibliothèque de graphiques.

## 8. Composants communs

Bouton (principal, secondaire, texte, danger), champ de formulaire avec
erreur, saisie de code à 6 chiffres, carte, bannière de niveau, nœud de
chemin et sa bulle, barre de navigation du bas, menu latéral, barre de
progression, bandeau, message temporaire (toast), squelette de chargement,
bloc d'erreur avec « Réessayer », fenêtre de confirmation.

**Jeu d'icônes SVG (à dessiner pour Yekola)** : mon cours, catalogue, profil,
stats, retour, guide (livre), étoile (leçon), livre ouvert (introduction /
rappel), drapeau (exercice), coche, croix, cadenas, copier, soleil, lune,
langue, déconnexion, pas de connexion. Un seul fichier de composants React, chaque icône en
`currentColor`, sans bibliothèque d'icônes.

## 9. Animations

Toutes en CSS et SVG, sans bibliothèque. Elles servent à montrer que l'app
travaille, jamais à décorer.

- **Écran de démarrage** (écrit dans `index.html`, visible avant React) : le Y
  et le point jaune de `icone-y.svg` sur le fond du thème. Le Y **respire**
  doucement (léger agrandissement), le point **rebondit**. L'écran disparaît
  en **fondu** (0,3 s) dès que la première page est prête.
- **Connexion lente** : si le démarrage dépasse **8 secondes**, le texte
  « Connexion lente… on continue » (ou « Slow connection… still loading »)
  apparaît sous le logo, dans la langue gardée sur l'appareil, sinon celle du
  navigateur.
- **Barre de progression** : fine (3 px), bleue, en haut de l'écran pendant
  un changement de page. Elle n'apparaît qu'après 150 ms (rien ne clignote
  sur une page rapide), avance vite puis ralentit, se remplit à la fin et
  s'efface.
- **Squelettes** : blocs gris (`surface-2`) qui scintillent doucement à la
  place du contenu en chargement (liste de cours, chemin, leçon). Cachés aux
  lecteurs d'écran ; le bloc annonce « Chargement… ».
- **Boutons pendant l'envoi** : un cercle qui tourne à côté du texte, le
  bouton est désactivé (pas de double envoi).
- **Pas de connexion** : bloc avec une icône SVG, « Pas de connexion », une
  phrase d'aide et le bouton « Réessayer » (qui tourne pendant la nouvelle
  tentative).
- **Mouvement réduit** : si le téléphone demande moins de mouvement
  (`prefers-reduced-motion`), **toutes** les animations et transitions sont
  coupées. Les états restent visibles sans bouger : logo fixe, écran retiré
  sans fondu, barre pleine, blocs gris fixes, cercle arrêté, défilement
  instantané.

## 10. Leçon : retours et animations (F4)

Inspiré de Duolingo **pour le fonctionnement seulement** : nos couleurs, nos
icônes, nos sons. Pas de cœurs, pas d'énergie, pas de « passe à l'offre
payante » pendant une leçon.

**Pendant la leçon**

- **Barre de progression** en haut, qui se remplit à chaque étape et à chaque
  question, avec « Étape 2 sur 5 » pour les lecteurs d'écran. Un reflet clair
  sur le dessus, et un **éclat de lumière** qui la traverse après chaque bonne
  réponse.
- **Étapes** : chaque nouvelle étape arrive en **glissant** depuis la droite
  (0,32 s) au lieu d'apparaître d'un coup.
- **Réponses du QCM** : elles **entrent l'une après l'autre** (70 ms d'écart),
  en montant avec un petit rebond.
- **Barre de retour** qui monte du bas après chaque réponse :
  - juste : la barre monte avec un **rebond élastique** (elle dépasse un peu,
    puis revient), fond `success`, **coche qui se dessine** (trait SVG),
    **explosion de 12 étoiles** en deux cercles autour d'elle, un message tiré
    au hasard dans une petite liste (« Bien joué ! », « Exact ! », « Tu as
    tout compris ! »…) ;
  - faux : fond `error`, icône croix, message bienveillant (« Pas tout à
    fait… », « Presque ! »…) ;
  - le bouton **« Continuer »** est dans la barre, à portée de pouce ;
  - la couleur n'est jamais le seul signe : icône et texte aussi ;
  - la barre est annoncée aux lecteurs d'écran (`role="status"`).
- **« Explique ma réponse »** dans la barre : ouvre l'explication de la
  question (elle existe déjà pour chaque question de QCM).
- **Carte de réponse** : la bonne réponse **grossit puis se calme** (0,45 s) ;
  la mauvaise **tremble** nettement (4 allers-retours, 0,4 s).
- **Vibration** (Android seulement : l'iPhone ne le permet pas aux sites) :
  courte (25 ms) à chaque bonne réponse.
- **Combo de bonnes réponses** (compté dans la leçon, remis à zéro par une
  erreur) :

  | Bonnes réponses de suite | Couleur de la barre de progression               | Messages                                         |
  | ------------------------ | ------------------------------------------------ | ------------------------------------------------ |
  | 0 à 2                    | bleu (`primary`)                                 | « Bien joué ! », « Exact ! »…                    |
  | 3 et 4                   | jaune (`accent`)                                 | « Tu enchaînes ! », « Belle série ! »…           |
  | 5 et plus                | orange (`combo` : #f57c00 clair, #ffa040 sombre) | « Rien ne t'arrête ! », « Tu es inarrêtable ! »… |
  - dès 3 de suite, une pastille **« 3 de suite ! »** apparaît dans la barre
    verte avec un petit « pop » ;
  - le **son de bonne réponse monte d'un ton** à chaque bonne réponse de
    suite (Web Audio, 6 tons au plus), puis repart du bas après une erreur.

- **Questions ratées reprises** à la fin de la leçon, jusqu'à ce qu'elles
  soient justes.

**Écran de fin de leçon**

- Pourcentage de réussite qui **monte de 0 au score** (0,9 s), chaque
  **chiffre qui change saute** un peu, message selon le résultat, bouton **« Revoir mes réponses »** (chaque question avec coche
  ou croix et son explication). Les lecteurs d'écran entendent directement
  « Ton score : 90 % ».
- Leçon réussie : **36 confettis légers** (petits rectangles en CSS, aux
  couleurs de Yekola) qui tombent une fois, le son de victoire et une
  **vibration plus longue** (Android).
- Puis « Leçon suivante », ou « Réessayer » sous 80 %.
- **Le même écran sert au nouveau parcours d'entrée** (après F4) : à la fin de
  la première leçon sans compte, il affiche « C'est le moment de créer ton
  profil » avec « Créer un profil » et « Plus tard ».

**Chemin du cours**

- La **prochaine leçon** est entourée d'un anneau jaune, d'où part
  doucement une **onde** (2,4 s, sans fin).
- Au retour sur le chemin juste après avoir réussi une leçon, son nœud fait
  un **éclat de lumière** (halo qui grandit et 10 rayons qui partent), une
  seule fois.

**Sons**

- Trois sons créés pour Yekola et joués par Web Audio (aucun fichier à
  télécharger), aux **timbres chauds** plutôt que des « bips » (ondes pures
  avec quelques harmoniques, frappe en 5 ms puis chute naturelle) :
  - **bonne réponse** au **marimba** : deux notes qui montent (do, sol),
    un ton plus haut à chaque bonne réponse de suite (combo, 6 tons au plus) ;
  - **mauvaise réponse** en **cloche douce** : deux notes qui descendent,
    aigus adoucis par un filtre ;
  - **leçon réussie** au **marimba** : arpège qui monte, petite reprise et
    accord qui résonne (environ 1,4 s).
- Même volume doux pour les trois (0,12).
- Joués seulement après que l'élève a touché l'écran (règle des navigateurs,
  et pas de son surprise).
- Tous les sons respectent le réglage **« Sons »** (gardé sur l'appareil,
  son écran de réglage arrive avec F6).

**Décidé pour F4** (voir ROADMAP.md) : correction question par question côté
API, mais c'est toujours le serveur qui compte les réponses et valide la
leçon. Après une mauvaise réponse au QCM, la barre rouge montre **la bonne
réponse et l'explication**. Le score de 80 % compte **la première réponse**
de chaque question : la reprise des questions ratées ne le change pas.

**Légèreté** : toutes les animations n'utilisent que le déplacement, la
taille (`transform`) et le fondu (`opacity`), pour rester fluides sur les
téléphones modestes. Jamais plus d'une **quarantaine d'éléments animés** en
même temps (36 confettis au plus).

**Réglages du profil**

- **Effets : Normal / Réduits** (gardé sur l'appareil, posé sur
  `<html data-effects="reduced">`).
- **Vibrations : Activées / Désactivées** (affiché seulement si le téléphone
  sait vibrer).

**Moins de mouvement** : si le téléphone demande de réduire les animations
(`prefers-reduced-motion`) **ou** si l'élève choisit « Effets : réduits »,
plus rien ne bouge : pas d'étoiles, pas de confettis, pas d'éclat de
lumière, le score s'affiche tout de suite, et toutes les autres animations
sont coupées (la coche est affichée déjà dessinée). Les couleurs du combo,
la pastille, les sons et les vibrations restent.

**XP et série de jours (Phase 4 avancée)** : tout est calculé par le
serveur (voir ROADMAP) ; le front affiche seulement ce qu'il reçoit. Un
invité ne voit ni XP ni série.

- **Écran de fin, leçon réussie** : sous le score, « +15 XP » (pierre taillée
  bleue, le nombre monte comme le score), puis la série avec notre flamme
  orange (`--yk-combo`, cœur jaune) : « Série : 3 jours de suite ! » si elle vient de
  gagner un jour (la flamme grandit en tournant), sinon « Série : 3 jours,
  journée déjà faite ». Révision du jour déjà comptée : « pas de XP en
  plus ». Objectif atteint ce jour-là : carte « Objectif atteint : 7 jours
  de suite ! » avec « Choisir un nouvel objectif ». Rien après un QCM raté.
- **Carte « Ma série »** (panneau de droite) : jours de suite, puis
  « Journée faite, reviens demain ! », « Réussis une leçon aujourd'hui pour
  garder ta série. » ou « Réussis une leçon pour démarrer ta série. » ; XP
  total ; objectif : jauge orange « Objectif : 3 sur 7 jours », « Objectif
  de 7 jours atteint ! », ou le lien « Choisir un objectif de série ».
  Flamme grise (cœur pâle) tant que la série est à 0.
- **Profil** : « Série et XP » (série en cours, meilleure série, XP gagnés)
  et l'objectif de série : Aucun / 7 / 14 / 30 jours, enregistré par l'API.
  Les liens « Choisir un objectif » mènent à `/profil#objectif`.
- Après le QCM, le compte est mis à jour avec les valeurs du serveur, sans
  relire `/auth/me`.
- **Icônes à nous** : flamme (série, voir section 14), pierre taillée (XP).
- **Fuseau horaire** de l'appareil envoyé automatiquement à la création de
  l'invité, à l'inscription, à la connexion et au départ vers Google.

## 11. App installée et hors ligne (F7)

- **Installer l'app** : carte dans les Réglages (bouton du navigateur sur
  Android et Chrome ; sur iPhone, « Partager → Sur l'écran d'accueil » ;
  « L'app est installée » une fois faite ; cachée si le navigateur ne sait
  pas installer). Après une leçon réussie, un élève connecté (pas un invité)
  voit une seule fois la carte « Installe Yekola sur ton téléphone », avec
  « Plus tard ».
- **Bandeaux en haut de l'écran** (pastilles centrées, par-dessus la page) :
  « Hors ligne · données du 14 déc., 11:00 » quand l'app relit des copies,
  retiré dès que le serveur répond ; « Nouvelle version disponible » avec
  « Recharger », jamais forcé (l'élève finit sa leçon d'abord).
- **Front trop ancien** (l'API répond 426) : écran plein « Nouvelle version
  disponible », « Recharge l'app pour continuer. Ta progression est
  gardée. », bouton « Recharger ». Jamais d'erreur incompréhensible.
- **Hors ligne** : le catalogue, le chemin, les leçons déjà ouvertes et la
  prochaine leçon (gardée en arrière-plan, sauf invité ou économie de
  données) se relisent ; l'éditeur et l'aperçu marchent. Le QCM et
  « Vérifier » attendent le réseau, avec un message clair : « Tu es hors
  ligne. Le QCM a besoin d'internet pour être corrigé… », « Tu es hors ligne
  : la vérification a besoin d'internet. Ton code est gardé sur ce
  téléphone. »
- **Réseau lent** : une lecture attend le serveur 6 secondes au plus ;
  au-delà, la copie gardée s'affiche avec le bandeau « Hors ligne », et la
  copie est mise à jour dès que le serveur répond (la page suivante la
  montre). Sans copie, on attend le serveur.
- **Cadenas qui s'ouvre** : au retour sur le chemin, la leçon que le serveur
  vient de débloquer apparaît grise avec un cadenas, l'anse se lève, puis le
  cadenas s'efface (1,3 s). Rien quand une leçon refaite ne débloque rien.
  Sans animation (moins de mouvement), le nœud est simplement ouvert.

## 12. Règles de code du front

- TypeScript, boucles plutôt que `reduce()`, **aucun opérateur ternaire, y
  compris dans le JSX** : on utilise des `if` avant le `return`, des petites
  fonctions ou des composants.
- Le Markdown des cours est affiché avec le HTML brut désactivé.
- Le navigateur ne reçoit jamais les solutions ni les paramètres des
  vérifications, et la bonne réponse d'une question de QCM seulement après la
  réponse de l'élève : le front n'affiche que ce que l'API renvoie.
- Poids visé : moins de 150 Ko (compressé) de JavaScript au premier
  chargement, sans l'éditeur.

## 13. Accueil (landing v3) et pages Confidentialité / Conditions

Inspirée de l'esprit des grandes pages d'accueil d'apps d'apprentissage (gros
dessins, gros titres, rythme), sans rien copier : pas de personnage, nos
couleurs, nos phrases, des dessins sur le code.

- **En-tête** qui reste en haut : logo, bouton « Commencer » (compte invité ;
  son erreur s'affiche sous « Continuer »).
- **Haut de page** : grand dessin (téléphone qui montre une leçon, tuiles
  HTML / CSS / JS en relief, coche, flamme, étoiles qui flottent), titre
  « Apprends à coder, pas à pas, même avec un petit forfait. », trois gros
  boutons en relief (« Continuer », « J'ai déjà un compte », « Créer un
  compte »), langue. Sur téléphone : dessin au-dessus, texte dessous.
- **Bande des cours** : HTML, CSS, JavaScript avec leurs badges, vers le
  catalogue. Rien sur les cours à venir.
- **6 sections dessin + texte** qui alternent gauche / droite sur grand
  écran : leçons courtes, corrigé tout de suite, écris du vrai code, même sans
  connexion (en disant que le QCM et « Vérifier » attendent internet), garde
  le rythme, gratuit pour commencer (jamais « gratuit pour toujours »). Titres
  de 36 à 48 px très gras en bleu (`text-link`).
- **« Installe l'app »** centrée : bouton, explication iPhone ou « ouvre
  Yekola sur ton téléphone » ; cachée si l'app est déjà installée.
- **Bande de fin bleu nuit** (la même dans les deux thèmes), bord du haut
  arrondi : « Apprends à coder avec Yekola », gros bouton jaune « Commencer
  maintenant », puis le bas de page en colonnes : Yekola (Les cours, Contact),
  Légal (Confidentialité, Conditions), Langue du site.
- **Dessins** : SVG à la main (`web/src/components/landing/`), couleurs de
  marque fixes ; le cadre des objets (téléphone, fenêtre, chronomètre) suit le
  thème (`--yk-art-frame`), pour rester visible en sombre. Le dessin du haut
  est dans le premier chargement ; tout le reste est chargé juste après.
- **Animations au défilement** (`Reveal`) : les dessins arrivent par le côté,
  les textes montent, le haut grandit à l'ouverture ; petites formes qui
  flottent, curseur qui clignote, flamme qui vacille. Rien avec moins de
  mouvement (téléphone ou profil) ; sans IntersectionObserver, tout est
  visible.
- **Contact** : `mailto:` réglé par `VITE_CONTACT_EMAIL` au build, caché sans
  adresse valable.
- **Pages `/confidentialite` et `/conditions`** : ouvertes à tous, connecté ou
  non ; textes dans `web/src/pages/legal_texts.ts`, chargés seulement avec ces
  pages. Chaque phrase doit rester vraie : une nouvelle donnée gardée, un
  nouveau service ou une durée changée demande de relire ces textes et de
  changer la date de mise à jour.
- **Onboarding** : une icône à nous devant chaque réponse (décorative, le nom
  du bouton reste le libellé). Expérience : 3 barres, autant de pleines que
  de niveau ; temps par jour : une horloge dont le secteur suit les minutes ;
  sources : icônes génériques (bulle, pouce, note de musique, lecture, appareil
  photo, enveloppe…), jamais le logo de la marque.

## 14. Illustrations : guide de style

Les grands dessins de l'app (fin de leçon, fin de niveau, écrans vides et
d'erreur, landing, plus tard avatars et schémas) suivent tous ces règles. Ils
sont dessinés à la main en SVG pour Yekola : pas de banque d'images, pas
d'emoji, pas de personnage copié.

**Couleurs** (fixes, les mêmes en clair et en sombre ; chaque couleur a sa
teinte « ombre » plus foncée pour le relief) :

| Rôle                          | Face      | Ombre     |
| ----------------------------- | --------- | --------- |
| Bleu de marque (actions)      | `#1B86EE` | `#1270CC` |
| Jaune (récompense, cœur de la flamme) | `#FFC72C` | `#E0A800` |
| Orange (flamme de série)      | `#FF8A3D` | `#D9661F` |
| Vert (réussite, coche)        | `#2BB673` | `#1A7F4B` |
| Nuit (code, écrans sombres)   | `#12324F` | `#0A2238` |
| Cours HTML / CSS              | `#E8622C` / `#7C4DDB` | `#B9461A` / `#5B34B0` |
| Neutres (cartes, lignes)      | blanc, `#E9F1F9`, `#D8E2EC` | `#D8E2EC` |

- Au plus **4 couleurs vives par dessin**, plus les neutres. Le rouge n'est
  jamais utilisé pour un échec : un échec est dessiné en bleu et neutres
  (encourager, pas punir). Le score d'une leçon ou d'un exercice raté
  s'affiche aussi en couleur neutre (texte normal), jamais en rouge ; seules
  les croix des réponses fausses restent rouges.
- Le **cadre des objets** (téléphone, fenêtre, chronomètre) utilise
  `--yk-art-frame` / `--yk-art-frame-shadow` : nuit en clair, bleu plus clair
  en sombre, pour rester visible sur le fond sombre.
- L'orange `#FF8A3D` sert à la flamme de série et aux petits signaux (hors
  ligne).
- **La série est toujours notre flamme**, la même partout (en-tête, carte de
  série, réglages, écran de fin, dessins) : une goutte arrondie qui monte en
  une pointe, avec une petite langue sur la gauche et un bas bien rond ; un
  cœur jaune en goutte au centre. Orange `#FF8A3D` (ombre `#D9661F`) et cœur
  jaune `#FFC72C` dans les dessins ; dans l'icône, la flamme prend la couleur
  de la série (`--yk-combo`) avec son cœur jaune, ou devient grise, cœur
  pâle, quand la série est à 0. Sa forme est définie une seule fois
  (`FLAME_OUTER`, `FLAME_CORE` dans `icons.tsx`) et reprise par les dessins.
  Ce n'est la copie d'aucune autre app : pas de flamme penchée, pas de
  double pointe en haut.

**Formes**

- Tout est arrondi : rayons de 8 à 30 (pour une zone de dessin de 300 à 400
  de large), ronds, pilules. Pas d'angle vif, pas de dégradé, pas de flou.
- **Relief** : chaque forme principale a une copie pleine de sa teinte
  « ombre », décalée vers le bas d'environ 3 % de la hauteur du dessin
  (comme les nœuds du chemin et les gros boutons).
- Le texte n'est jamais écrit dans un dessin : des **barres arrondies** de 6 à
  9 de haut le suggèrent (lignes de code en couleurs, lignes de texte en
  neutre). Un dessin se comprend dans les deux langues.
- Pas de visage ni de personnage dans les illustrations. **Exception : les
  avatars** (section 15), où les visages sont permis.
- Étoiles à 5 branches jaunes (points, score), coches blanches dans un rond
  vert, flamme orange à cœur jaune (série).

**Traits**

- Icônes (zone de 24) : traits de 2, bouts et angles arrondis, couleur du
  texte (section 8).
- Dessins : surtout des **aplats sans contour**. Les traits servent aux
  détails : 3 à 4 d'épaisseur (zone de 300 à 400), bouts et angles arrondis ;
  bordure de 2,5 à 3 en `#D8E2EC` pour une carte blanche. La coche d'un rond
  fait environ 22 % de son rayon d'épaisseur.

**Taille, accessibilité, mouvement, poids**

- Zone de dessin d'environ 320 × 240 pour un écran, affichée sur 14 à 20 rem
  de large au plus ; jamais plus haute que la moitié d'un écran de téléphone.
- Décoratif (`aria-hidden`) : le texte à côté donne le sens.
- Mouvement léger (petites pièces qui flottent, entrée qui grandit), coupé
  avec moins de mouvement : le dessin reste alors entier et immobile.
- Moins de 4 Ko gzip par dessin ; chargé seulement avec sa page.
- Pièces communes (couleurs, relief, coche, étoile, flamme…) dans
  `web/src/components/art/`.

## 15. Avatars

**Exception au guide des illustrations** : les avatars ont des visages. Le
reste du style s'applique (formes rondes, aplats, relief décalé vers le bas,
couleurs de la marque pour les vêtements et les fonds).

- **Calques**, du fond vers l'avant : fond, vêtement, cheveux de derrière,
  oreilles et tête (ovale pour tous), yeux (avec sourcils, nez, bouche),
  lunettes, cheveux de devant. Une coiffure a donc deux parties : derrière
  la tête et sur le front.
- **Choix** (petite version) : 4 teintes de peau (de très foncée à brun
  clair), 6 coiffures (courts, afro, tresses perlées, locks, macarons,
  nattes collées), 3 yeux (ronds, rieurs, grands), lunettes (aucune, rondes,
  carrées, épaisses), 3 vêtements (t-shirt, sweat à capuche, chemise en
  pagne), 6 fonds (ciel, soleil, feuille, mangue, violet, nuit).
- **Couleurs**, en couches à part (ajoutées à la fin de la liste) :
  8 couleurs de cheveux (noir par défaut, brun, châtain, auburn, blond,
  gris, bleu, violet), 7 couleurs de monture (noir par défaut, bleu, vert,
  jaune, orange, violet, rose), 8 couleurs de vêtement (bleu par défaut,
  vert, orange, jaune, violet, rose, bleu nuit, gris). Chaque couleur a sa
  teinte d'ombre pour le relief. Elles passent au dessin par des variables
  CSS (`--yk-avatar-hair`…). Sur un pagne jaune, les ronds passent en blanc.
  Détails fixes : perles et attaches jaunes, bande verte des locks.
- Dans le créateur, l'onglet d'un calque montre sa couleur d'abord, puis
  ses formes (Coiffure : couleur des cheveux, puis coiffures).
- Les fonds sont fixes, pareils en thème clair et sombre : un avatar se
  reconnaît partout.
- **Enregistrement** : une liste de numéros, un par calque, dans l'ordre de
  `AVATAR_LAYERS` (`api/app/types/avatar.ts` et `web/src/lib/avatar.ts`).
  Le serveur vérifie chaque numéro. Un nouveau choix s'ajoute **à la fin de
  son calque**, un nouveau calque à la fin de la liste, jamais ailleurs :
  les numéros déjà enregistrés gardent leur sens. Un front plus ancien
  dessine le choix 0 pour un numéro qu'il ne connaît pas.
- **Sans avatar** : l'initiale du nom, en blanc dans un cercle bleu. Un
  invité n'a jamais d'avatar.
- **Créateur** (`/profil/avatar`) : en haut, « Fermer » (sans enregistrer),
  le titre et « Terminé » (enregistre) ; puis le grand aperçu (buste sur son
  fond) et un onglet par calque, avec une icône à nous. Peau et fond : des
  pastilles de couleur ; les autres calques : des cartes qui montrent
  l'avatar avec ce choix. Chaque choix porte son nom (« Afro », « Lunettes
  rondes ») pour les lecteurs d'écran ; flèches gauche et droite entre les
  onglets. Sur grand écran, l'aperçu à gauche et les choix à droite.
- **Avatar vivant**, dans l'aperçu du créateur seulement : il respire
  (monte et descend de 2 à 3 px en 3 s), cligne des yeux toutes les 4 à 5 s
  (sauf les yeux rieurs, déjà fermés) et fait un petit saut à chaque choix.
  Tout s'arrête avec moins de mouvement. Ailleurs (menu, profil, cartes des
  choix), l'avatar est immobile.
- **Profil** : l'avatar en grand sur son fond, avec un crayon « Modifier mon
  avatar » en haut à droite ; puis le nom, l'email et « Depuis décembre
  2026 ». Sans avatar : l'initiale en grand et « Créer mon avatar ».
- **Menu** : l'entrée Profil montre l'avatar de l'élève (ou son initiale)
  au lieu de l'icône ; un invité ou un visiteur garde l'icône.
