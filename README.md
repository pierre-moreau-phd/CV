# Pierre Moreau — Site CV / portfolio

Site CV de Pierre Moreau (ML Engineer, IA santé, docteur en informatique).
Thème sombre, une colonne de lecture, bilingue EN/FR, 100 % statique.

## 🌐 En ligne

**[pierre-moreau-phd.github.io/CV](https://pierre-moreau-phd.github.io/CV/)** (GitHub Pages)

## Architecture

Le site est généré à partir d'une **source unique** : `build.js`.
Tout le contenu (EN + FR) et les métadonnées SEO y sont centralisés ;
`node build.js` régénère les deux pages statiques.

Le **CV PDF** (FR + EN) a sa propre source, `cv.js`, lue par `build.js` :
`node build.js --pdf` écrit `cv/cv-fr.html` et `cv/cv-en.html`, puis les imprime avec
Chrome headless en `Pierre_Moreau_CV_FR.pdf` et `Pierre_Moreau_CV_EN.pdf` (liens du site).
Chemin de Chrome modifiable par la variable `CHROME`.

```
build.js          # SOURCE UNIQUE : contenu bilingue (objet CONTENT) + SEO → génère les pages
cv.js             # contenu du CV PDF (FR + EN) + gabarit d'impression
cv/               # cv-fr.html, cv-en.html (générés) + fonts/ (TTF statiques, licence OFL)
Pierre_Moreau_CV_FR.pdf / _EN.pdf   # générés par `node build.js --pdf`
index.html        # EN  (généré, ne pas éditer à la main)
index-fr.html     # FR  (généré, ne pas éditer à la main)
styles.css        # design (variables CSS + classes), thème sombre
script.js         # surligne dans la barre du haut la section en cours (facultatif)
favicon.svg/.ico  # favicon (monogramme « P »)
apple-touch-icon.png  # icône iOS (180×180)
og-image.png      # image Open Graph / Twitter (source : og-image.svg)
sitemap.xml / robots.txt
```

### Modifier le contenu

1. Expérience, compétences, formation, langues : **`cv.js`** (communs au site et au PDF).
   Le reste (en-tête, projets, jeux, contact, SEO) : `CONTENT` / `SEO` dans **`build.js`**.
2. Lancer `node build.js` → régénère `index.html` et `index-fr.html`.
3. Committer les fichiers générés.

⚠️ Ne pas éditer `index.html` / `index-fr.html` directement : ils sont écrasés au prochain build.

### Thème

Couleurs, typographies et espacements sont des variables CSS en tête de `styles.css`
(`:root { --bg, --accent, --tx, --disp, --mono, ... }`).

### Règles du CV PDF (lisible par les logiciels de tri)

Une colonne, vrai texte, pas de pointillés ni de flèches, pas de césure, ligatures coupées,
polices **TTF statiques** auto-hébergées (une police variable s'embarque en Type 3 et sort mal
du PDF). Vérifier après chaque modification : `pdffonts` (tout en CID TrueType),
`pdftotext` (texte dans l'ordre), et que chaque PDF tient en 2 pages.

## Fonctionnalités

- **Bilingue EN/FR** : deux pages statiques distinctes (bon SEO, `hreflang`, JSON-LD par langue),
  bascule EN/FR dans la barre de navigation.
- **SEO complet** : `canonical`, alternates `hreflang`, Schema.org `Person`, Open Graph, Twitter Cards.
- **Sans dépendance JS externe** : interactions en JavaScript vanilla (aucune librairie).
  Le site reste lisible sans JavaScript (contenu servi en HTML statique).
- **Responsive** et **accessible** : lien d'évitement, focus clavier visible, aucune animation
  imposée, styles d'impression.
- **Polices** : Space Grotesk (titres), IBM Plex Sans (texte), IBM Plex Mono (dates seulement),
  via Google Fonts sur le site, en TTF locales pour le PDF.
- **Image d'aperçu** : `og-image.svg` → `og-image.png` (rendu Chrome avec les polices de `cv/fonts`).

## Développement local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python3 -m http.server 8000   # puis http://localhost:8000
```

## Déploiement

GitHub Pages sert directement les fichiers statiques du dépôt.
Après modification : `node build.js --pdf`, puis commit + push sur `main`.
