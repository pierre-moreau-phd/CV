# Points du fond : entraînement hors ligne

Les quatre réseaux de départ (`GRAINES` dans `script.js`) sortent de ce script : neuro-évolution sur les relevés
des murs de la page (lettres du nom, lignes de texte, boutons, petits filets) : l'en-tête à 1024, 1280 et 1440 px
de large, plus des tranches de 900 px de la page entière à 1280 px (`grille-page-1280.json.gz`).

    node outils/fond-ia/train.js '{"gens":300,"pen":0.3,"scale":250,"seed":7,"page":true,"out":"best.json"}'

Les 4 premiers génomes de `best.json` deviennent `GRAINES`. Réglages identiques à `script.js` :
9 entrées (5 rayons de 80 px, direction et distance de la cible, biais), 8 neurones cachés, 2 sorties
(virage, vitesse). Le script compare aussi, sur 30 s par carte, les réseaux évolués à 12 réseaux au hasard.
Avec les tranches de page (24-12-2026) : même distance à la souris qu'avant, trois fois moins de collisions
(2,0 % du temps contre 6,2 %, graines de test 101 à 105).

Les relevés `grille-*.json.gz` ont été pris sur la page du 24-12-2026 ; si la mise en page change beaucoup,
les refaire (carte `grid` de `build()` dans `script.js`, exportée depuis le navigateur) puis réentraîner.
