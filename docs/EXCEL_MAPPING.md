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

Le lien U5 et le chapitrage du [tutoriel](https://www.youtube.com/watch?v=M2vOqQGyf9Q) ont été identifiés lors de l'audit du classeur. La piste audio et les manipulations filmées restent non vérifiées. Le tableau décrit une correspondance fonctionnelle. FinPilot n'importe pas directement de classeur XLSX.
