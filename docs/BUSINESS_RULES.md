# Règles de gestion

Les montants entiers sont exprimés en centimes sauf XAF et XOF (francs). Le compte d'une entrée est crédité, celui d'une dépense débité. Un transfert a une source et une destination distinctes. Les deux écritures sont les projections d'une seule ligne. Un retrait inverse le trajet et réduit l'enveloppe. Une opération en attente ne participe jamais au réalisé.

La date bancaire commande l'historique, le mois choisi commande le budget. Le report cumule les ouvertures incluses et les mouvements antérieurs selon leur mois d'imputation afin de ne pas recompter la paie anticipée. Le rapprochement avec le solde bancaire peut donc comporter un décalage. Le reste à vivre est le revenu net de dépenses avant épargne. Le reste à dépenser suit les mouvements du mois budgétaire sur les comptes disponibles et le report.

Une dette est comprise dans les dépenses. Seul le versement hors intérêts réduit le capital. Un remboursement reçu réduit les dépenses. Le couple conserve les montants communs dans une colonne distincte.

## Solde disponible

Les comptes marqués comme réservés et ceux liés à un objectif sont exclus du solde disponible, du report, de la courbe et du solde du bilan annuel. La règle est appliquée aux comptes existants et à l’historique selon les réglages actuels. Un compte lié à plusieurs objectifs est exclu une seule fois. La suppression du dernier lien le réintègre si la mise de côté manuelle est désactivée. Le solde disponible vaut zéro si tous les comptes sont mis de côté.

Les virements entre deux comptes disponibles sont neutres. Un versement vers un compte exclu réduit le disponible, un retour l’augmente. Une opération entre deux comptes exclus n’a aucun effet sur le disponible. Une affectation à un objectif est déduite une seule fois du reste à dépenser, même si le livret est déjà exclu. Les dépenses prévues sur un compte exclu ne réduisent pas la projection du disponible.

L’accueil filtre aussi les opérations récentes et les indicateurs de revenus et dépenses. Les mouvements complets restent dans Transactions. Les soldes individuels restent dans Comptes. L’espace Épargne additionne les progressions des projets, sans ajouter les soldes bancaires des livrets.

## Journal et compte

| Type v1 | Banque | Réalisation mensuelle |
|---|---|---|
| 0 Dépense | − montant | Dépenses + montant |
| 1 Revenu | + montant | Revenus + montant |
| 2 Transfert | − source, + destination | Neutre, sauf objectif associé qui augmente l'épargne |
| 3 Épargne ou investissement | − source, + destination | Épargne + montant |
| 4 Remboursement de dette | − montant | Dépense totale, capital réduit du montant hors intérêts |
| 5 Remboursement reçu | + montant | Dépenses − montant |
| 6 Retrait d'épargne | − livret, + destination | Épargne − montant |

Le solde est nul avant l'ouverture puis vaut ouverture + mouvements validés jusqu'au minimum entre aujourd'hui et la fin du mois choisi. Le prévisionnel par compte ajoute les attentes jusqu'au mois choisi et les restes de plans qui désignent ce compte, y compris les crédits des objectifs liés. Les rappels libres et mensualités de dettes non planifiées ne changent pas le budget.

## Plan, calendrier et synthèse

- Une prévision est identifiée par type, catégorie, nom de dépense éventuel et objectif éventuel. Pour le mois demandé, retenir le début le plus récent parmi les plans applicables (fin incluse). Une exception ponctuelle expire dès le mois suivant. Une prévision globale d'épargne est réduite du montant des prévisions ciblées, avec un minimum de zéro. Les versements ciblés sont exclus du réalisé global résiduel.
- Reste à enregistrer par ligne = max(0, prévu − réalisé − attentes). Les échéances au jour 31 sont ramenées au dernier jour valide. Un remboursement déjà saisi dans le mois masque le rappel de la dette. Un rappel manuel reste informatif.
- Dépenses à venir = somme des max(0, prévu − réalisé) des dépenses. Les attentes déjà prévues ne sont pas déduites une seconde fois. Une attente hors plan est visible dans les comptes. Projection de fin de mois = reste à dépenser − dépenses à venir. Cette projection reste budgétaire et ignore revenus et épargne à venir.
- Reste sur revenus = revenus − dépenses nettes − épargne nette. Écart = réel − prévu. Taux d'épargne = épargne nette / revenus. Les moyennes annuelles divisent les flux par douze, y compris les mois sans activité. Les stocks de dette et de solde ne sont pas additionnés.
- Les montants communs sont répartis selon la clé du profil, arrondis à l'unité monétaire minimale pour la première personne. La seconde reçoit la différence exacte. L'attribution utilise le titulaire du compte source, y compris pour un versement vers un livret.

## Objectifs et dettes

Le cumul d'objectif vaut initial + versements − retraits à date réelle. Progression = cumul / cible. Reste = max(0, cible − cumul). La moyenne répartit les versements nets cumulés depuis le début entre les mois budgétaires à solde d'épargne positif. Le rythme requis divise le reste par les mois entiers encore disponibles, au moins un, avec arrondi supérieur. Projection = cumul + moyenne × mois entiers restants. Cette adaptation actualise le rythme au lieu de repartir de la date initiale. Un investissement suit des versements, sans valorisation boursière.

Le capital remboursé vaut capital déjà payé + somme des paiements hors intérêts. Le capital restant est le capital initial diminué du capital remboursé. L'estimation simple des intérêts vaut capital restant × taux annuel en pourcentage × mois entiers restants / 1 200, arrondie à l'unité minimale. Aucun tableau d'amortissement contractuel n'est déduit.

Un changement de devise de même précision conserve les chiffres après confirmation. Les changements entre francs entiers et devises en centimes sont bloqués en présence de montants.

## Premier mois et transition

Le [parcours de préparation](INITIALISATION.md) utilise le jour local au démarrage de l’application. Le 1er, le budget complet commence immédiatement. Du 2 au dernier jour, il commence le 1er du mois suivant. La date du relevé initial reste indépendante. Un jour de paiement déjà passé est retiré de la ligne temporaire et conservé pour le mois complet.

Les revenus fixes, les charges fixes, les enveloppes variables et les versements d’épargne se répètent par défaut. Les revenus variables sont ponctuels par défaut. La répétition se règle ligne par ligne. Deux salaires exigent deux noms distincts, même sur deux comptes différents. Les prévisions actives existantes sont protégées.

Pour le mois entamé, un champ vide ou nul ne crée rien. Un complément positif crée une prévision ponctuelle. Sa cible additionne les opérations nettes validées, celles en attente et le complément de cette ligne ou de cet objectif. Avec 10 € payés, 10 € en attente et 60 € supplémentaires, la cible est de 80 € et le reste est de 60 €. Un remboursement net qui rendrait la cible nulle ou négative demande une vérification.

Au premier démarrage sans journal ni prévisions, l’estimation de fin de mois part des soldes inclus, ajoute les revenus encore attendus et soustrait dépenses et épargne restantes. Elle est masquée en présence de comptes archivés ou de lignes de transition utilisant un compte hors report. Les prévisions ne modifient jamais le relevé. Le report réel utilise les mouvements validés.

## Plusieurs dépenses dans une catégorie

Deux lignes distinctes comme Netflix et Amazon peuvent partager la catégorie Abonnements. Chacune a son montant, sa récurrence, son compte et sa progression. Les analyses par catégorie les regroupent. Les paiements, remboursements et opérations en attente sont rapprochés par catégorie et nom de dépense, sans distinction de casse pour le nom. Le libellé exact de la transaction sert de solution de repli quand la sous-catégorie est vide.

Une ligne générique sans nom distinct reçoit les opérations restantes de la catégorie. Son montant s’ajoute à celui des lignes nommées. Pour prévoir 30 € au total dont Netflix à 12 €, prévoir 18 € pour les autres abonnements. Si un nom de dépense est identique à sa catégorie, l’assistant conserve une ligne générique. Une prévision nommée déjà active ne peut pas être écrasée depuis l’assistant.

## Suivi des prévisions et changements datés

- La saisie calcule le reste sur la prévision du **mois budgétaire**. Elle retire d’abord l’ancienne opération en cas de modification, puis déduit du prévu le réalisé, les attentes et le montant en cours de saisie. Un remboursement reçu restaure de la marge. Le reste négatif est affiché comme dépassement.
- Un changement mensuel prend effet à partir du mois courant ou d’un mois futur. La série précédente se termine le mois d’avant. La nouvelle ligne reprend la même clé, le compte, la date d’échéance et la fin éventuelle. Si le changement porte sur le premier mois de la série, son montant est corrigé directement. Les exceptions ponctuelles restent prioritaires. Une collision le mois choisi est signalée.
- Une réinitialisation met fin à toutes les séries antérieures encore actives et supprime toutes les prévisions à partir du mois choisi. Elle ne modifie aucun mouvement ni objectif. Le montant réel peut donc rester non nul dans un budget réinitialisé.
- Les graphiques utilisent le mois budgétaire. Le réalisé comprend les dépenses et crédits, déduction faite des remboursements reçus. Les virements, l’épargne et les attentes sont exclus. Les montants nets négatifs restent dans le détail et le total, les parts graphiques utilisent les montants positifs.
- Pour chaque jour, la prévision cumulée additionne les échéances déjà atteintes et la fraction du budget sans date correspondant aux jours écoulés. L’arrondi est fait sur le cumul en unité monétaire minimale. Une échéance au 31 est ramenée au dernier jour d’un mois court. Une opération réelle affectée à un mois différent est placée à la borne la plus proche. La courbe réelle s’arrête au jour courant.
