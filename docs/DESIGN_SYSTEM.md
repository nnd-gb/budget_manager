# Identité et composants

## Typographie

[Clash Display](https://www.fontshare.com/fonts/clash-display) donne leur forme aux titres, au message de bienvenue et aux grands soldes de l’accueil et de l’épargne. Le nom GBudget utilise Champ si elle est installée sur l’appareil, avec Clash Display en remplacement. Aucun fichier Champ n’est fourni.

[Satoshi](https://www.fontshare.com/fonts/satoshi) sert à la navigation, aux textes, aux champs et aux montants courants. La fonction OpenType `tabular-nums` aligne les chiffres des tableaux et du journal. Les deux polices variables couvrent les besoins sans ajouter une famille pour les chiffres.

Les styles partagés se trouvent dans `public/vendor/typography.css`. Le script `npm run fonts` extrait les deux WOFF2 officiels sans modification. Les binaires sont hébergés avec le site et gardés hors du dépôt. Voir la [licence Fontshare](../public/vendor/fontshare-license.txt). La licence Lucide est dans public/icons-license.txt.

[Aperçu sur ordinateur](typographie-bureau.png) · [Aperçu sur mobile](typographie-mobile.png)

## Couleurs et composants

Le fond #161615 accueille les textes #F7F6F1 et #B4B5AD. Le dégradé #FFCE62, #F0DF76 et #A7E695 marque l'action principale. Revenus #B9ED91, dépenses #FFBD81 et épargne #81D5C9 sont également accompagnés de libellés.

SavingsHero.vue reprend la composition de l'accueil. Le bocal et Paris se fondent dans le décor à droite grâce à un masque radial sur [ordinateur](epargne-bureau.png). Sur [mobile](epargne-mobile.png), le cadrage et deux dégradés préservent la lisibilité du montant à gauche.

Icon.vue utilise une collection locale de tracés SVG. Les nouveaux motifs Melody (deux notes), Storm (nuage avec éclair), Online (fenêtre avec renouvellement), Power, Phone, Sport et Users sont dessinés sur une grille 24 × 24. Les réglages permettent de modifier l'association à une catégorie, y compris les catégories personnelles. Seules les clés du catalogue sélectionnent un dessin.

La grille s'empile sur mobile. Les tableaux annuels défilent dans leur propre conteneur. Les champs ont des libellés, les boutons graphiques un intitulé accessible et les formulaires s'ouvrent dans un dialogue natif.

## Flèches du parcours guidé

GuideArrow utilise un tracé SVG doré qui pointe vers une action, un champ ou une consigne. Il reste décoratif pour les lecteurs d’écran. Le mouvement est limité et désactivé si la personne préfère réduire les animations. La flèche accompagne l’ajout de la première ligne, puis la suite du parcours. Les listes natives et les boutons restent accessibles au clavier.

La préparation associe la progression et les champs à gauche, le mois et les totaux à droite. Sur un écran étroit, le résumé suit les champs. Chaque page vide peut être passée. Les lignes complètes se replient à l’ajout suivant et restent modifiables. Voir [le tutoriel](tutoriel.png) et [le formulaire mobile](initialisation.png).

## Emblème

Le G incliné en trois bandes reprend la palette or et vert. La source est `public/gbudget.svg`. Les fichiers icon192.png et icon.png déclinent cet emblème aux formats 192 et 512 pixels pour l’installation.
