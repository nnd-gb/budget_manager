# FinPilot 2.0 — Rapport de livraison

## Terminé

- Audit et reproduction du visuel initial. Ajout du bandeau de voyage et des pictogrammes personnalisables.
- Dix routes Vue, journal, comptes, budget et bilan annuel, calendrier, épargne, investissements, dettes, analyses, couple facultatif et paramètres.
- Deux espaces locaux Dexie, contrôle des relations et des révisions, reprise v1, sauvegardes JSON, export CSV et chiffrement optionnel.
- PWA, cache versionné, dist compilé et workflow Pages prêt. Sources de référence et classeur inchangés.
- TypeScript strict, 33 tests unitaires, parcours Edge sur huit largeurs et essai hors connexion réussis. Voir [les résultats](docs/TESTS.md).

## Décisions et limites

L'unité de stockage est un espace complet. Chaque écriture remplace un agrégat validé. Ce choix simplifie le chiffrement et les transferts internes. Mesurer les performances avant un usage sur des historiques très volumineux. Le couple utilise les comptes et les titulaires du même espace. Pas de partage réseau. Une opération d'investissement mesure les versements, sans cours de marché. Les intérêts futurs sont une estimation simple.

La reprise des plans et catégories conserve les noms v1 comme clés de regroupement. La saisie d'un libellé de sous-catégorie est libre. Les contrôles de doublon restent des avertissements. Le rapprochement des montants prévus est effectué par catégorie ou objectif, sans connexion bancaire. Les montants masqués restent visibles dans les champs d'édition.

L'accès aux dossiers parents était restreint pour esbuild. Le chargeur runner est configuré pour Vite et Vitest. Le test du serveur de développement a été exécuté avec le droit de lecture nécessaire. La compilation de production et le parcours final ont réussi dans le bac à sable.

## Suite

Aucune tâche locale de compilation en cours. Les contrôles sur téléphone physique, une revue d'accessibilité assistée et un essai d'actualisation sur une véritable installation restent à faire. La vérification vidéo intégrale et le recalcul dans Sheets nécessitent des sources accessibles. Aucune publication GitHub effectuée. Suivre [le guide de déploiement](docs/DEPLOYMENT.md) uniquement après autorisation.
