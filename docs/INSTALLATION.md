# Installation et première utilisation

Depuis la racine du dépôt budget_manager, utiliser Node 22.12 ou plus récent avec npm. Le développement a été vérifié avec Node 26 sur Windows. Dans Codespaces ouvrir le même dossier puis suivre les étapes ci-dessous.

1. Lancer `npm install` ou `npm ci` pour respecter exactement package-lock.json.
2. Exécuter `npm run dev`. Visiter l'adresse affichée avec le suffixe /budget_manager/. Dans Codespaces ouvrir le port transféré par HTTPS, en conservant ce suffixe.
3. Vérifier la démo, puis ouvrir Mode démo → Passer à mon budget. Pour commencer aujourd'hui, saisir le solde de chaque compte et uniquement les nouvelles opérations. Pour reprendre l'historique, fermer le formulaire et choisir le début du suivi dans Paramètres avant d'ouvrir les comptes à leur date de référence.
4. Si nécessaire, activer le couple et attribuer les titulaires dans Comptes. Créer un livret, l'exclure du report si son solde est réservé, puis créer l'objectif lié. L'action Transfert peut alimenter l'objectif en une saisie.
5. Pour installer la version compilée, ouvrir le site en HTTPS, attendre le premier chargement, puis utiliser le menu d'installation du navigateur ou le partage vers l'écran d'accueil sur iOS. Tester une réouverture hors ligne.

Le développement et la prévisualisation ont généralement des ports différents. Ils ne partagent pas les données. Ne pas ouvrir index.html par double-clic.
