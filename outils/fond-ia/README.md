# Points du fond : entraînement hors ligne

Les quatre réseaux de départ (`GRAINES` dans `script.js`) sortent de ce script : neuro-évolution sur les relevés
des murs de la page (lettres du nom, lignes de texte, boutons, filets) à 1024, 1280 et 1440 px de large.

    node outils/fond-ia/train.js '{"gens":300,"pen":0.3,"scale":250,"seed":7,"out":"best.json"}'

Les 4 premiers génomes de `best.json` deviennent `GRAINES`. Réglages identiques à `script.js` :
9 entrées (5 rayons de 80 px, direction et distance de la cible, biais), 8 neurones cachés, 2 sorties
(virage, vitesse). Le script compare aussi, sur 30 s par carte, les réseaux évolués à 12 réseaux au hasard.

Les relevés `grille-*.json.gz` ont été pris sur la page du 24-12-2026 ; si la mise en page change beaucoup,
les refaire (carte `grid` de `build()` dans `script.js`, exportée depuis le navigateur) puis réentraîner.
