# Contrôles de livraison

## Exécution

Lancer `npm ci`, `npm test`, `npm run build` puis `npm run smoke`. Le dernier script attend Edge installé localement et le port 4267 libre. Il lance le serveur de prévisualisation sur la boucle locale et crée des contextes de navigateur temporaires. BROWSER permet d'utiliser un autre canal Playwright installé. Les captures d'inspection restent dans node_modules.

## Résultats de cette livraison

- 62 tests Vitest réussis dans tests/planning.test.ts, tests/budget.test.ts, tests/onboarding.test.ts, tests/monthSetup.test.ts et tests/profile.test.ts. Les cas couvrent comptes, soldes, dépenses, revenus, transferts, épargne, dettes, intérêts, attentes, corrections, suppression, report, année, mois court, récurrences, enveloppes, migration, import, CSV, arrondis, intégrité, déchiffrement et concurrence. Dexie est exercé avec fake-indexeddb puis dans un navigateur réel.
- TypeScript strict et compilation Vite réussis. L'accueil a aussi été ouvert via le serveur de développement Vite.
- scripts/smoke.mjs a parcouru les douze routes à 320, 375, 390, 430, 768, 1024, 1440 et 1920 pixels dans Edge sans débordement horizontal de la page. Les tableaux défilent localement. Pas d'erreur JavaScript observée dans le parcours principal.
- Création d'une sous-catégorie avec icône, d'un rappel, d'une prévision, d'un investissement, d'une dette et d'une dépense. Ajout, modification et suppression d'un transfert affecté. Vérification du rechargement et passage à l'espace personnel.
- Création de compte personnel, téléchargement JSON, restauration avec confirmation, protection par mot de passe, rechargement, déverrouillage hors ligne et chargement de la photo d'épargne depuis le cache. Migration d'une fixture v1 dans un autre profil puis rechargement, contrôle de l'absence de doublon et préservation de l'ancienne clé.
- Les essais initiaux ont mis en évidence une date de démo trop longue pour un mois, une transition de largeur à 320 px et un fragment de route dans la clé du cache. Corrections intégrées avant la dernière exécution.

Le parcours Edge vérifie aussi le tutoriel interactif et le solde de la démo avant et après exercice, la recherche sans accent, la lecture hors ligne, l’annulation après retour, les champs obligatoires, un second compte à zéro hors report et sa modification.

## Accès à l’espace personnel

Le scénario Edge vérifie la sortie du tutoriel complet, l’ouverture du premier compte depuis le mode d’emploi, le solde de 420 € et le nom affichés dès la confirmation sans rechargement. Il retourne dans la démo, vérifie son solde d’origine, passe le guide puis ouvre la préparation personnelle. Un profil neuf à 320 px crée directement un compte de 725 €, diffère la préparation, revient dans la démo et quitte le premier exercice sans suivre le second. Le solde personnel est conservé.

## Nom d’utilisateur

Vérification des profils vierges, des pseudos et des titulaires en mode couple. Le parcours Edge contrôle l’indépendance du nom fictif, l’annulation du premier compte, le nom affiché après enregistrement et sa modification depuis les préférences après rechargement. Un essai complémentaire à 320 px avec deux noms de 60 caractères vérifie les largeurs de l’accueil, des comptes, du budget à deux, de l’initialisation et des paramètres.

## Revenus variables facultatifs

Dans le tutoriel, le parcours Edge coche **Aucune pour le moment**, vérifie le nouveau total et l’absence de la ligne dans le récapitulatif, puis restaure le brouillon. Dans le budget personnel, il ignore une ligne incomplète, vérifie qu’aucun revenu variable n’a été créé, puis ajoute un revenu ponctuel nommé « Missions photo ». Après rechargement, il revient sur le mois préparé et modifie son montant de 125 € à 145 €.

## Initialisation du mois

Les dix tests de monthSetup couvrent le 1er et le 2, le 29 février, décembre vers janvier, les cinq groupes, deux salaires distincts, un objectif existant, la récurrence, les dates passées, les montants invalides, les doublons, les opérations en attente et l’absence de mouvement bancaire. Ils vérifient aussi la répartition des paiements, remboursements et attentes entre dépenses d’une même catégorie, le calcul du complément sur une ligne générique et la création d’une catégorie personnalisée.

Dans Edge, le scénario crée deux comptes fictifs, vérifie la limite, en modifie un, en supprime un, enchaîne les deux exercices puis initialise un budget personnel à 375 px. Il modifie et retire un compte provisoire, saisit deux revenus fixes, Netflix et Amazon dans Abonnements, Concerts dans une catégorie créée à la volée et Courses dans Alimentation. Il contrôle le préremplissage d’un paiement Netflix. En cours de mois, il vérifie que 420 € disponibles et 80 € hors report donnent une estimation de 360 € après 60 € de courses prévues, avec un solde disponible de 420 € et 80 € consultables séparément dans Comptes. Il ouvre le mois préparé puis revient au mois courant.

Un essai Edge complémentaire à 375 px avec la date locale simulée du 1er janvier 2027 vérifie le profil en couple, la conservation du titulaire dans l’éditeur, la création d’un seul revenu variable en janvier et l’absence d’étape de transition.

## Solde disponible

Les tests couvrent les comptes mis de côté, la liaison d’un objectif, les transferts dans les deux sens, les attentes, le cas où tous les comptes sont exclus et les virements internes neutres. Dans Edge, le scénario vérifie la séparation des 420 € disponibles et des 80 € en réserve. Il réintègre le second compte, puis le lie à un objectif de 300 € déjà alimenté à hauteur de 25 €. Après rechargement, l’accueil et la courbe indiquent 420 €. La page Épargne indique 25 €.

## Comparaisons avec les règles du classeur

Avec 1 000 € et 200 €, un transfert de 100 € donne 900 € et 300 €. La somme des soldes individuels reste à 1 200 €. Si le second compte est mis de côté, le disponible passe de 1 000 € à 900 €. Une paie de 100 € le 28 janvier affectée à février augmente la banque de janvier sans entrer dans ses revenus. Pour 1 500 € de revenus, 600 € de dépenses et 100 € de versement, les restes hors report avant et après épargne sont 900 € et 800 €. Ces exemples sont testés par le moteur. Ils comparent les calculs aux règles documentées, sans exécuter le classeur.

## Vérifications complémentaires

Sur un téléphone réel, valider l'installation, la reprise après éviction du cache, le clavier décimal et les zones sûres. Vérifier la navigation au lecteur d'écran, la mise à jour entre deux versions publiées et le retour depuis un fichier chiffré sur un autre appareil. Les tests automatiques ne couvrent pas toutes les combinaisons de formulaires ni tous les navigateurs.

## Transactions, révisions et graphiques

- Les tests de calcul couvrent le salaire et le loyer décalés, l’exception mensuelle, les bornes de série, les conflits, la réinitialisation, les remboursements, les attentes et le calendrier de février à 29 jours.
- Dans un profil Edge isolé, le parcours vérifie un achat de 50 €, un dépassement, l’attente du mois suivant et sa modification sans double déduction. Il contrôle le graphique, le curseur par jour, le changement de salaire dans trois mois et les deux réponses à la confirmation de réinitialisation.

## Recherche et vidéos

Le test guideSearch vérifie notamment les accents, les lettres interverties, les synonymes, le classement et les bornes des chapitres. Le parcours navigateur ouvre la galerie à 375 px et contrôle les quatre miniatures, le chargement à la demande, les sous-titres, la reprise, le saut depuis la recherche, la réponse HTTP 206 et l’exclusion des vidéos du cache initial.

## Assistant Gabi

Les tests couvrent les saisies ambiguës, les devises, les comptes exclus, les prévisions nommées, les dates relatives, le changement d’année et les rappels terminés. Le parcours navigateur simule une dépense sur Revolut depuis Analyses, contrôle le reste, crée un rappel, recharge la page, termine le rappel et vérifie la préférence de visibilité.
