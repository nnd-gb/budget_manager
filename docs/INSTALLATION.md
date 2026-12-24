# Installation et première utilisation

Depuis la racine du dépôt budget_manager, utiliser Node 22.12 ou plus récent avec npm. Le développement a été vérifié avec Node 26 sur Windows. Dans Codespaces ouvrir le même dossier puis suivre les étapes ci-dessous.

1. Lancer `npm install` ou `npm ci` pour respecter exactement package-lock.json.
2. Exécuter `npm run dev`. Visiter l'adresse affichée avec le suffixe /budget_manager/. Dans Codespaces ouvrir le port transféré par HTTPS, en conservant ce suffixe.
3. La première visite ouvre la démo. Choisir **Passer à mon budget** pour commencer immédiatement ou **Essayer le tutoriel** pour s’entraîner. Suivre les flèches dans **Préparer** et **Suivre** avec les données fictives. Le mode d’emploi est accessible dans le même onglet et fonctionne hors ligne.
4. Choisir **Passer à mon budget**. Indiquer un nom, la date et le solde du relevé. Sur un budget vierge, choisir la devise et, si souhaité, un nom d’utilisateur différent du nom du compte. Pour reprendre des opérations anciennes, utiliser une date et un solde antérieurs aux opérations à relever. Confirmer si le montant est disponible pour les dépenses. Répéter pour chaque compte. Pour une correction, utiliser le crayon dans Comptes.
5. Vérifier le solde sur l’accueil personnel. Choisir **Initialiser mon budget** pour suivre [l’assistant de préparation](INITIALISATION.md), **Plus tard** pour rester sur l’accueil ou **Revoir la démo** pour revoir les exemples. L’assistant reste accessible depuis **Budget → Initialiser mon budget**. Vérifier les comptes. Ajouter les sources de revenus et les dépenses une par une, puis les objectifs. Passer les étapes vides. Dès le 2, préparer le mois suivant et indiquer les montants restant à couvrir pour la fin du mois actuel.
6. Si nécessaire, activer le couple et attribuer les titulaires dans Comptes. Créer un livret, l'exclure du report si son solde est réservé, puis créer l'objectif lié. L'action Transfert peut alimenter l'objectif en une saisie.
7. Pour installer la version compilée, ouvrir le site en HTTPS, attendre le premier chargement, puis utiliser le menu d'installation du navigateur ou le partage vers l'écran d'accueil sur iOS. Tester une réouverture hors ligne.

Le développement et la prévisualisation ont généralement des ports différents. Ils ne partagent pas les données. Ne pas ouvrir index.html par double-clic.

## Polices de caractères

`npm run dev` et `npm run build` lancent automatiquement `npm run fonts`. La première exécution demande un accès à Fontshare et utilise `tar.exe` sous Windows ou `unzip` sous macOS et Linux. Les archives restent dans `node_modules`. Les WOFF2 sont vérifiés puis servis localement. Les deux fichiers déjà installés suffisent pour reconstruire le site sans contacter Fontshare.

En cas d’accès réseau restreint, placer les archives officielles [Satoshi](https://api.fontshare.com/v2/fonts/download/satoshi) et [Clash Display](https://api.fontshare.com/v2/fonts/download/clash-display) dans `node_modules` sous les noms `satoshi.zip` et `clash-display.zip` après `npm ci`. Si la version change, vérifier la licence et les empreintes des fichiers dans `scripts/fonts.mjs`.
