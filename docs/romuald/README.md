# Le budget étudiant de Romuald

Ouvrir [index.html](index.html) dans Firefox pour lire les quatre vidéos, aller directement à une étape ou ouvrir les 28 captures. Conserver les fichiers du dossier ensemble. Les vidéos sont indépendantes de l’application et ne nécessitent aucune connexion.

| Vidéo | Durée | Contenu |
| --- | --- | --- |
| [Créer le profil et les comptes](01-comptes.mp4) | 1 min 16 s | Démo, prénom, solde initial, quatre comptes et exclusion des réserves |
| [Préparer le budget mensuel](02-initialisation.mp4) | 1 min 40 s | Salaire, aide occasionnelle, loyer, dépenses variables et objectifs |
| [Enregistrer les opérations](03-transactions.mp4) | 1 min 59 s | Salaire, loyer, virements, courses, attente, validation, aide et vérification des soldes |
| [Analyser et gérer son budget](04-analyses-et-guide.mp4) | 2 min 19 s | Graphiques, simulation de révision, réinitialisation annulée, sauvegarde, catégories, démo et guide |

Dans GBudget, ouvrir **Guide → Vidéos** ou le bouton **Vidéos** de la démo. La recherche retrouve les réponses et les chapitres. Le lecteur reprend la lecture sur le même navigateur et permet de partager un instant précis.

## Image et son

Les 159 captures du parcours de GBudget ont été réalisées dans Firefox sur un profil temporaire distinct. Le montage Full HD affiche les consignes et le pointeur. Les 28 captures principales sont disponibles séparément.

Les quatre pistes AAC viennent exclusivement des quatre MP4 du dossier de livraison final de Romuald. Chaque piste a été extraite puis réinsérée sans réencodage. La comparaison SHA-256 des flux audio a confirmé leur identité. Les VTT français de la même livraison donnent les horaires des 42 répliques. Le dossier `audio` distingue les extractions `-original.m4a` (mixage complet) des fichiers historiques `-voix-seule.m4a`. Seul le mixage complet est utilisé dans les vidéos.

## Réenregistrer la narration

[Script minuté PDF](voix-off/Script-Romuald.pdf) · [Prompteur avec vidéo muette](voix-off/prompteur.html) · [42 prises et fichiers de montage](voix-off/README.md)

## Données de l’exercice

La première partie simule le 1er décembre 2026 avant le versement du salaire. Les soldes initiaux fictifs sont à zéro. Romuald gagne 1 100 € par mois chez McDo. Il paie 400 € de loyer et prévoit 200 € d’épargne. Il ne compte pas les 100 € occasionnels de ses parents dans son revenu récurrent.

Les 500 € restants sont répartis à titre d’exemple entre courses (250 €), transports (75 €), sorties (100 €) et imprévus (75 €). Les dates et les objectifs sont également illustratifs. Le Livret Jeune reçoit 150 € par mois pour une cible fictive de 1 200 €. Le PEA reçoit 50 € par mois pour une cible fictive de 600 €. Les deux sont à la Caisse d’Épargne, abrégée CE à l’écran.

Au 23 décembre, sept opérations sont enregistrées. La paie de 1 100 € et l’aide de 100 € ont été reçues. Le loyer de 400 € et 50 € de courses ont été réglés. Un transfert de 250 € alimente Revolut depuis le compte courant. Les deux versements d’épargne totalisent 200 €.

| Compte | Solde final | Inclus dans le disponible |
| --- | ---: | --- |
| Caisse d’Épargne | 350 € | Oui |
| Revolut | 200 € | Oui |
| Livret Jeune | 150 € | Non |
| PEA | 50 € | Non |

Le disponible de **550 €** doit encore couvrir 450 € de dépenses prévues, soit 100 € de marge si le mois suit le plan. La simulation de hausse de salaire est annulée. Les exemples de dette et de gestion à deux appartiennent à la démo de Camille et Alex.

## Reprendre l’exercice

La consultation des vidéos ne modifie aucun espace. Pour refaire les opérations, utiliser GBudget dans un profil de navigateur réservé aux essais, puis ouvrir **Paramètres → Restaurer JSON**. **La restauration remplace les données de l’espace choisi.** Conserver une copie séparée des données personnelles et sélectionner décembre 2026 après import.

- [Budget initial](budget-initial.json) avec huit prévisions, deux objectifs et aucune opération.
- [Budget suivi](budget-suivi.json) avec les sept opérations validées.

[Création de Romuald](captures/02-creation-romuald.png) · [Quatre comptes](captures/05-quatre-comptes.png) · [Budget initial](captures/12-budget-initial.png) · [Soldes](captures/23-comptes.png) · [Analyses](captures/25-analyses.png)
