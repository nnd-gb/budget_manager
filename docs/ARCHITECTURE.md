# Architecture

Vue 3 monte un shell et des vues via Vue Router en mode hash. Pinia centralise le contexte du mois, les filtres et les projections réactives. Les vues partagent l'éditeur de dialogue. Les écritures passent par une copie validée, puis un dépôt Dexie avec contrôle de révision. La vue ne reçoit la nouvelle version qu'après validation de la transaction.

Les modèles et calculs purs sont indépendants du navigateur. Les services de chiffrement, d'échange et de migration traitent des données sérialisables. Un espace est un agrégat versionné, ce qui permet de chiffrer ses relations et ses libellés ensemble. Le service worker ne reçoit que des fichiers statiques.

## Parcours du code

- main.ts monte App.vue et inscrit le worker en production. router/index.ts relie dix routes à neuf vues, dont Projects partagée.
- composables/ui.ts prépare la saisie et la navigation. components/Editor.vue contient les champs du dialogue. DataTools.vue gère la restauration et le verrouillage. Overview, BalanceChart, ProjectDetail, Breakdown et YearTable sont des présentations réutilisables.
- stores/budget.ts pilote la session, les filtres et les projections. models/book.ts décrit les contrats. catalog.ts porte les libellés, demo.ts les exemples fictifs.
- services/finance.ts calcule les chiffres. validate.ts contrôle l'agrégat avant toute écriture. database/repository.ts applique la transaction, services/crypto.ts les opérations Web Crypto et services/backup.ts la compatibilité des sauvegardes.
- assets/style.css conserve la base graphique. extra.css ajoute les vues complémentaires. Les SVG d'Icon.vue proviennent d'un dictionnaire statique local.
