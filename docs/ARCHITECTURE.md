# Architecture

Vue 3 monte un shell et des vues via Vue Router en mode hash. Pinia centralise le contexte du mois, les filtres et les projections réactives. Les vues partagent l'éditeur de dialogue. Les écritures passent par une copie validée, puis un dépôt Dexie avec contrôle de révision. La vue ne reçoit la nouvelle version qu'après validation de la transaction.

Les modèles et calculs purs sont indépendants du navigateur. Les services de chiffrement, d'échange et de migration traitent des données sérialisables. Un espace est un agrégat versionné, ce qui permet de chiffrer ses relations et ses libellés ensemble. Le service worker ne reçoit que des fichiers statiques.

## Parcours du code

- main.ts monte App.vue et inscrit le worker en production. router/index.ts relie douze routes à onze vues, dont Projects partagée.
- composables/ui.ts prépare la saisie et la navigation. components/Editor.vue contient les champs du dialogue. DataTools.vue gère la restauration et le verrouillage. Overview, BalanceChart, ProjectDetail, Breakdown et YearTable sont des présentations réutilisables.
- stores/budget.ts pilote la session, les filtres et les projections. models/book.ts décrit les contrats. catalog.ts porte les libellés, demo.ts les exemples fictifs.
- services/finance.ts calcule les chiffres. validate.ts contrôle l'agrégat avant toute écriture. database/repository.ts applique la transaction, services/crypto.ts les opérations Web Crypto et services/backup.ts la compatibilité des sauvegardes.
- assets/style.css conserve la base graphique. extra.css ajoute les vues complémentaires. Les SVG d'Icon.vue proviennent d'un dictionnaire statique local.

## Accompagnement

Welcome.vue affiche la première action utile sur l’accueil. Les clés locales fpWelcome-demo et fpWelcome-own conservent le choix de masquer les conseils ou de différer la préparation. La valeur « later » masque uniquement la proposition de préparation. Guide.vue propose la simulation MonthWizard.vue, l’exercice Practice.vue et les fiches recherchables de models/guide.ts. L’exercice emploie models/exercise.ts, sans aucune écriture dans le dépôt. Le changement d’écran réinitialise l’exercice.

Editor.vue utilise AccountSetup.vue lors de toute création interactive. services/setup.ts valide le choix du report et réserve la configuration de la devise et du début du suivi aux budgets vierges. La seconde étape valide le brouillon dans la transaction Dexie habituelle. Le crayon conserve l’éditeur complet. Les imports et comptes existants ne sont pas réinitialisés.

## Préparer puis suivre

La route `#/initialisation` monte Initialization.vue et MonthWizard.vue. Le Guide utilise le même composant en mode fictif avec un budget isolé. SetupAccounts.vue gère les comptes fictifs en mémoire et utilise l’éditeur existant pour les comptes personnels. SetupLine.vue adapte les menus au groupe et distingue le nom de la dépense de sa catégorie. GuideArrow.vue fournit le repère visuel.

Le service monthSetup.ts choisit les périodes, contrôle les noms et construit une copie du budget. Le récapitulatif utilise summary sur cette copie. En mode personnel, seule la confirmation appelle commit pour enregistrer le lot validé. Le calendrier revient au mois courant. Depuis la démo, openSpace attend le retour à l’accueil puis le chargement de l’espace choisi avant d’ouvrir le formulaire éventuel. Après la première création, la mise à jour Pinia affiche immédiatement le solde sur l’accueil et Welcome.vue propose de lancer la préparation ou de la différer. Les comptes supplémentaires créés dans l’assistant conservent leur propre validation.

## Assistant local

Le composant Assistant.vue utilise la fonction prepare de services/assistant.ts. Les règles locales identifient un montant, une date relative, les noms de comptes et les dépenses prévues. La fiche de vérification reste modifiable. Les opérations utilisent le même éditeur et les mêmes contrôles que la saisie manuelle. Gabi travaille à partir de la date réelle, indépendamment du mois consulté. Le solde respecte les comptes exclus et le masquage des montants.

La fonction agenda lit les rappels actifs et les opérations en attente jusqu’à sept jours à venir, ainsi que les prévisions non soldées entre sept jours avant et sept jours après la date du jour. Une échéance peut donc appartenir au mois précédent ou suivant. Les rappels personnels restent visibles jusqu’à leur clôture. Aucune conversation n’est enregistrée et aucun service externe ne reçoit la saisie.
