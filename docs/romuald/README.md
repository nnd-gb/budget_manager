# Le budget étudiant de Romuald

Ouvrir [index.html](index.html) dans Firefox pour lire les quatre vidéos, aller directement à une étape ou ouvrir les 28 captures. Conserver les fichiers du dossier ensemble. Les vidéos sont indépendantes de l’application et ne nécessitent aucune connexion.

| Vidéo | Durée | Contenu |
| --- | --- | --- |
| [Créer le profil et les comptes](01-comptes.mp4) | 1 min 16 s | Démo, prénom, solde initial, quatre comptes et exclusion des réserves |
| [Préparer le budget mensuel](02-initialisation.mp4) | 1 min 40 s | Salaire, aide occasionnelle, loyer, dépenses variables et objectifs |
| [Enregistrer les opérations](03-transactions.mp4) | 1 min 59 s | Salaire, loyer, virements, courses, attente, validation, aide et vérification des soldes |
| [Analyser et gérer son budget](04-analyses-et-guide.mp4) | 2 min 19 s | Graphiques, simulation de révision, réinitialisation annulée, sauvegarde, catégories, démo et guide |

Les captures sont issues d’un parcours automatisé de FinPilot dans Firefox 162.0.2 sous Windows, sur un profil temporaire distinct. Les vidéos assemblent ces captures avec un curseur animé, des explications à l’écran et une voix française de synthèse. Les fichiers VTT reprennent les consignes affichées.

## Vérification du son

Les quatre pistes ont été réassemblées en respectant les limites des échantillons audio de 16 bits. Les 42 répliques ont été comparées aux enregistrements sources après décodage. La vidéo et les fichiers VTT restent identiques.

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

La consultation des vidéos ne modifie aucun espace. Pour refaire les opérations, utiliser FinPilot dans un profil de navigateur réservé aux essais, puis ouvrir **Paramètres → Restaurer JSON**. **La restauration remplace les données de l’espace choisi.** Conserver une copie séparée des données personnelles et sélectionner décembre 2026 après import.

- [Budget initial](budget-initial.json) avec huit prévisions, deux objectifs et aucune opération.
- [Budget suivi](budget-suivi.json) avec les sept opérations validées.

[Création de Romuald](captures/02-creation-romuald.png) · [Quatre comptes](captures/05-quatre-comptes.png) · [Budget initial](captures/12-budget-initial.png) · [Soldes](captures/23-comptes.png) · [Analyses](captures/25-analyses.png)

## Bande-son finale

Les quatre vidéos utilisent le nouvel enregistrement et le script chaleureux, avec une musique de fond. Les fichiers VTT à la racine suivent ce texte. Le dossier audio contient la voix sans musique. Les fichiers du dossier voix-off décrivent encore l’ancienne narration.
