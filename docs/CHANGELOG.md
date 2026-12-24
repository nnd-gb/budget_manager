# Version 2.0

- Port de Vue global vers Vue 3, TypeScript, Router, Pinia et Vite.
- Remplacement du stockage courant localStorage par des espaces Dexie avec validation et chiffrement facultatif.
- Ajout des comptes archivables, des dates initiales, du suivi à deux, des rappels, des exceptions, des investissements et de la ventilation des intérêts.
- Ajout des icônes de catégories, du bandeau de voyage et des rapports annuels.
- Reconstruction du cache à partir du contenu réel de dist. Suppression de la référence à la texture manquante.
- Tests Vitest et parcours navigateur isolés avec Edge.

## Argent disponible

- Le solde de l’accueil, sa courbe et les comptes affichés excluent les réserves et les comptes liés aux objectifs d’épargne.
- Comptes conserve les soldes individuels. Épargne affiche les projets et le journal complet reste accessible dans Transactions.

## Passage à l’espace personnel

- Le tutoriel peut être passé à tout moment, y compris entre la préparation et le suivi. L’écran final propose de commencer son budget.
- Le premier compte ouvre l’accueil personnel avec le solde actualisé. La préparation du budget peut être différée. Le lien de retour à la démo reste disponible en bas de l’accueil.

## Revenus variables facultatifs

- L’option **Aucune pour le moment** permet de continuer sans renseigner de revenu variable. Le choix reste réversible dans le récapitulatif.
- Le bouton **Ajouter un revenu variable** dans Budget permet de créer une prévision ponctuelle pour le mois sélectionné, avec un nom existant ou personnalisé.

## Nom d’utilisateur

- Le premier compte propose un champ visible pour un prénom ou un pseudo. Les préférences permettent de le modifier.
- L’accueil, le choix du titulaire et les suggestions de salaire reprennent les noms du profil. Le tutoriel garde un nom fictif indépendant.

## Préparation du premier mois

- Deux exercices fléchés dans le guide et fiches sur le démarrage en cours de mois et les revenus multiples.
- Profil et couple facultatifs au premier compte, puis assistant accessible depuis Budget. Le tutoriel permet de créer jusqu’à deux comptes fictifs. L’étape des comptes propose la modification et la suppression.
- Saisie progressive sur cinq pages, choix « Autre » pour les noms et catégories, suivi distinct de plusieurs dépenses dans une même catégorie.
- Budget complet au premier jour du mois, transition ponctuelle en cas d’arrivée plus tard, estimation initiale et raccourci vers le mois préparé.
- [Mode d’emploi illustré](INITIALISATION.md), tests des calculs et parcours Edge sur douze routes.

## Transactions et analyses

- Saisie guidée par les prévisions du mois avec calcul immédiat du reste. Raccourcis de dépenses et options secondaires repliées.
- Changement daté de montant mensuel et réinitialisation des prévisions à partir du mois choisi.
- Comparaison par catégorie et suivi quotidien des dépenses dans Analyses. [Mode d’emploi illustré](INITIALISATION.md#enregistrer-un-achat).

## Guide vidéo et identité GBudget

Nouvel emblème en G, icônes installables et exports GBudget. Le guide relie les questions aux 42 chapitres de Romuald. La recherche comprend les synonymes, les accents et les petites fautes de frappe.

## Assistant Gabi

Ajout de la saisie rapide et des rappels directement depuis chaque page. Les rappels terminés restent consultables dans le calendrier.
