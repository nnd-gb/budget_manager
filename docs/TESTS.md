# Contrôles de livraison

## Exécution

Lancer `npm ci`, `npm test`, `npm run build` puis `npm run smoke`. Le dernier script attend Edge installé localement et le port 4267 libre. Il lance le serveur de prévisualisation sur la boucle locale et crée des contextes de navigateur temporaires. BROWSER permet d'utiliser un autre canal Playwright installé. Les captures d'inspection restent dans node_modules.

## Résultats de cette livraison

- 33 tests Vitest réussis dans tests/budget.test.ts. Les cas couvrent comptes, soldes, dépenses, revenus, transferts, épargne, dettes, intérêts, attentes, corrections, suppression, report, année, mois court, récurrences, enveloppes, migration, import, CSV, arrondis, intégrité, déchiffrement et concurrence. Dexie est exercé avec fake-indexeddb puis dans un navigateur réel.
- TypeScript strict et compilation Vite réussis. L'accueil a aussi été ouvert via le serveur de développement Vite.
- scripts/smoke.mjs a parcouru les dix routes à 320, 375, 390, 430, 768, 1024, 1440 et 1920 pixels dans Edge sans débordement horizontal de la page. Les tableaux défilent localement. Pas d'erreur JavaScript observée dans le parcours principal.
- Création d'une sous-catégorie avec icône, d'un rappel, d'une prévision, d'un investissement, d'une dette et d'une dépense. Ajout, modification et suppression d'un transfert affecté. Vérification du rechargement et passage à l'espace personnel.
- Création de compte personnel, téléchargement JSON, restauration avec confirmation, protection par mot de passe, rechargement, déverrouillage hors ligne et chargement de la photo d'épargne depuis le cache. Migration d'une fixture v1 dans un autre profil puis rechargement, contrôle de l'absence de doublon et préservation de l'ancienne clé.
- Les essais initiaux ont mis en évidence une date de démo trop longue pour un mois, une transition de largeur à 320 px et un fragment de route dans la clé du cache. Corrections intégrées avant la dernière exécution.

## Comparaisons avec les règles du classeur

Avec 1 000 € et 200 €, un transfert de 100 € donne 900 € et 300 €. Le total reste à 1 200 € même avec un objectif. Une paie de 100 € le 28 janvier affectée à février augmente la banque de janvier sans entrer dans ses revenus. Pour 1 500 € de revenus, 600 € de dépenses et 100 € de versement, les restes hors report avant et après épargne sont 900 € et 800 €. Ces exemples sont testés par le moteur. Ils comparent les calculs aux règles documentées, sans exécuter le classeur.

## Vérifications complémentaires

Sur un téléphone réel, valider l'installation, la reprise après éviction du cache, le clavier décimal et les zones sûres. Vérifier la navigation au lecteur d'écran, la mise à jour entre deux versions publiées et le retour depuis un fichier chiffré sur un autre appareil. Les tests automatiques ne couvrent pas toutes les combinaisons de formulaires ni tous les navigateurs.
