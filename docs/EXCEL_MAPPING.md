# Du classeur au domaine

| Feuille Excel | Cellule ou plage de référence | Fonctionnalité | Formule ou règle métier | Équivalent dans l'application | État d'implémentation | Écarts et observations |
|---|---|---|---|---|---|---|
| Commence ici - Configuration | D9:D17, C24:D38 | Profil et comptes | Titulaires et devise | Paramètres et comptes | Implémenté | Sans limite de lignes |
| Planification annuelle | G18:AC123 | Récurrence | Montant répété ou ponctuel | Plans et bilan annuel | Implémenté | Priorité à l'exception |
| Transactions | B9:J3502 | Journal | Date et mois distincts | Transactions | Implémenté | Transfert unique |
| Janvier à Décembre | G9, E13:G15 | Disponible | Report + entrées − dépenses − épargne | Accueil et budget | Implémenté | Report recalculé |
| Janvier à Décembre | C38:I52 | Banque | Ouverture + mouvements | Comptes | Implémenté | Les attentes couvrent tout le journal |
| Calendrier | B7, K8:X42 | Échéances | Jour limité au mois | Calendrier | Implémenté | Exceptions incluses |
| Epargne & Investissement | C17:X31 | Objectifs | Initial + versements nets | Épargne | Implémenté | Retraits déduits |
| Dettes | C16:U30 | Capital | Initial − capital remboursé | Dettes | Implémenté | Intérêts séparés |
| Analyse des dépenses | R17:AO49 | Ventilation | Regroupement par domaine | Analyses | Implémenté | Catégories personnalisables |
| Focus couple | D18:J66 | Contributions | Regroupement par titulaire | Couple | Implémenté | Commun compté une seule fois |
| Dashboard annuel | D19:AG31 | Bilan | Somme des mois | Analyses | Implémenté | Taux réel / prévu |
| DATA | I4:AN8 | Listes | Choix selon famille | Formulaire | Implémenté | Listes locales |
| DATA 2 | K3:JZ3, AA4 | Agrégation | Exclure les attentes | Moteur TypeScript | Implémenté | Filtre du compte corrigé de février à décembre |

## Interprétations

Les cellules E38 des mois suivants reprennent une ouverture au lieu de la clôture. Les revenus bancaires des blocs suivants utilisent la colonne O de janvier. Les attentes sont limitées à la ligne 100 et le commun peut être ajouté deux fois. FinPilot recalcule chaque solde à partir du compte et de la date, sans reproduire ces références. Les autres hypothèses sont décrites dans BUSINESS_RULES.md.

Le lien U5 et le chapitrage du [tutoriel](https://www.youtube.com/watch?v=M2vOqQGyf9Q) ont été identifiés lors de l'audit du classeur. Les passages utiles ont ensuite été vérifiés à partir de la piste audio et d’images du MP4 fourni. Le guide est autonome et le fichier vidéo reste hors de l’application. Le tableau décrit une correspondance fonctionnelle. FinPilot n'importe pas directement de classeur XLSX.

## Repères du tutoriel et adaptation dans FinPilot

| Passage du MP4 | Geste expliqué | Adaptation retenue |
|---|---|---|
| 1 min 25 à 2 min 14 | Début du suivi, devise, titulaires, catégories et comptes liés | Les informations nécessaires au premier compte sont prioritaires. Le profil et le couple sont facultatifs dès le premier compte. Les sous-catégories se règlent dans Paramètres. |
| 2 min 14 à 3 min 23 | Préparer revenus, charges fixes, plafonds variables et épargne | Les sources de revenus fixes, les revenus variables, les charges fixes, les dépenses variables et les objectifs ont chacun leur page. Chaque ligne a sa propre récurrence. L’exercice ajoute un plafond fictif de 80 € pour les courses. |
| 3 min 23 à 4 min 03 | Attentes, démarrage en cours de mois et paie anticipée | La date bancaire est obligatoire dans FinPilot. Le mois budgétaire peut être différent. L’exercice fait valider la même opération. |
| 5 min 12 à 5 min 43 | Solde initial et report, exemple de 500 € puis 20 € de courses | Le compte exige une date, un solde explicite, un nom et un choix de report. L’exercice montre le résultat de 480 €. |
| 5 min 47 à 6 min 16 | Validation rapide d'une charge et suivi des achats variables | Enregistrer le solde d'une prévision ouvre la transaction à vérifier. Aucun débit parallèle. |
| 6 min 16 à 7 min 32 | Calendrier, objectifs, dettes, analyses et bilan | Le mode d’emploi distingue le capital déjà payé du capital restant. Les rappels sont informatifs. |
| 7 min 32 à 8 min 02 | Virement de 100 €, affectation à l’épargne et retrait | Un transfert lié à l’objectif suffit pour les deux effets. Le retrait se saisit en positif avec le type dédié. |
| 8 min 02 à 8 min 19 | Virements des titulaires vers un compte commun | Le guide propose la même séquence dans un espace partagé localement. |

Le scénario pédagogique assemble deux exemples de la vidéo. Il ajoute un budget de courses, une étape en attente et un objectif Voyage. Chaque étape recalcule les indicateurs avec les fonctions de production sur un budget fictif séparé.

## Choix de démarrage propre à FinPilot

Les passages sur le début du suivi, les montants restant à payer et le report ont inspiré le [parcours de démarrage](INITIALISATION.md). Le seuil du 2 du mois est une adaptation demandée pour l’application. La vidéo explique comment reprendre le mois en cours. FinPilot réserve le budget complet au prochain 1er et propose des lignes ponctuelles jusqu’à cette date. La saisie ligne par ligne et les flèches facilitent la saisie sur téléphone.
