# GBudget 2.0 — Rapport de livraison

## Terminé

- Solde disponible distinct des réserves et des comptes liés aux objectifs. Les soldes individuels sont consultables dans Comptes et les projets dans Épargne.

- Tutoriel facultatif. En fin de démo, accès explicite au budget personnel. Après création du premier compte, affichage immédiat de l’accueil et choix entre initialiser le budget, le faire plus tard et revoir la démo.

- Nom d’utilisateur facultatif au premier compte, modifiable dans les préférences. Accueil personnalisé, titulaires et suggestions de salaires en solo ou en couple. Le tutoriel utilise un nom fictif indépendant.

- [Initialisation guidée](docs/INITIALISATION.md) avec flèches, saisie progressive sur cinq pages distinctes, récapitulatif, budget du premier mois complet et prévisions ponctuelles pour finir le mois en cours. Les comptes restent modifiables indépendamment.

- Audit et reproduction du visuel initial. Ajout du bandeau de voyage et des pictogrammes personnalisables.
- Douze routes Vue, guide interactif, initialisation obligatoire à chaque création, journal, comptes, budget et bilan annuel, calendrier, épargne, investissements, dettes, analyses, couple facultatif et paramètres.
- Deux espaces locaux Dexie, contrôle des relations et des révisions, reprise v1, sauvegardes JSON, export CSV et chiffrement optionnel.
- PWA, cache versionné, dist compilé et workflow Pages prêt. Sources de référence et classeur inchangés.
- TypeScript strict, 62 tests unitaires, parcours Edge sur huit largeurs et essai hors connexion réussis. Voir [les résultats](docs/TESTS.md).

## Décisions et limites

L'unité de stockage est un espace complet. Chaque écriture remplace un agrégat validé. Ce choix simplifie le chiffrement et les transferts internes. Mesurer les performances avant un usage sur des historiques très volumineux. Le couple utilise les comptes et les titulaires du même espace. Pas de partage réseau. Une opération d'investissement mesure les versements, sans cours de marché. Les intérêts futurs sont une estimation simple.

La reprise des plans et catégories conserve les noms v1 comme clés de regroupement. La saisie d'un libellé de sous-catégorie est libre. Les doublons potentiels du journal déclenchent un avertissement. L’assistant bloque les prévisions en double. Le rapprochement des montants prévus est effectué par catégorie, nom de dépense ou objectif, sans connexion bancaire. Les montants masqués restent visibles dans les champs d'édition.

L'accès aux dossiers parents était restreint pour esbuild. Le chargeur runner est configuré pour Vite et Vitest. Le test du serveur de développement a été exécuté avec le droit de lecture nécessaire. La compilation de production et le parcours final ont réussi dans le bac à sable.

## Suite

Aucune tâche locale de compilation en cours. Les contrôles sur téléphone physique, une revue d'accessibilité assistée et un essai d'actualisation sur une véritable installation restent à faire. Les extraits du MP4 utilisés pour le tutoriel sont documentés dans docs/EXCEL_MAPPING.md. Le recalcul dans Sheets reste à vérifier. Aucune publication GitHub effectuée. Suivre [le guide de déploiement](docs/DEPLOYMENT.md) uniquement après autorisation.

## Suivi mensuel

La saisie tient compte de la prévision choisie, des opérations en attente et des corrections. Les révisions datées et la réinitialisation préservent les mois antérieurs. Les deux graphiques comparent la répartition et le rythme des dépenses. Voir le [parcours illustré](docs/INITIALISATION.md#enregistrer-un-achat).

## Guide et vidéos

Les quatre vidéos de Romuald sont accessibles dans **Guide → Vidéos** et depuis la démo. Les captures Firefox ont été refaites sous GBudget. Le stockage des espaces et la lecture des sauvegardes précédentes conservent leurs identifiants. Voir le [dossier de montage](docs/romuald/README.md).

## Assistant Gabi

La démo et le budget personnel utilisent chacun leurs propres données. Gabi réutilise le calendrier et les formulaires de GBudget. La saisie rapide prépare un brouillon modifiable. Les rappels restent dans le site. La préférence de visibilité du robot est commune aux espaces de ce navigateur.
