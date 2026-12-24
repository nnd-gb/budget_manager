<h1 align="center">GBudget</h1>

<p align="center">
  <a href="#français">Français</a> · <a href="#english">English</a>
</p>

## Français

**Gérez votre argent, donnez vie à vos projets.**

GBudget est une application web de gestion de budget personnel développée avec **Vue.js**. Retrouvez vos comptes au même endroit, suivez vos dépenses et voyez combien vous pouvez mettre de côté chaque mois. Vous pouvez commencer sans inscription.

**Guide → Vidéos** propose les quatre épisodes de Romuald (7 min 14 s). On peut aussi les ouvrir depuis la démo. Cherchez « loyer » ou « virement Revolut » pour accéder directement au chapitre et aux questions associées. Le lecteur propose les sous-titres français, la reprise sur cet appareil et un lien à partager au moment voulu.

[Aperçu de la galerie](docs/guide-videos.png) · [Lecture par chapitre](docs/guide-lecture.png) · [Recherche](docs/guide-recherche.png)

Le [dossier du tutoriel](docs/romuald/README.md) contient aussi les 28 captures de Firefox. Ouvrez `docs/romuald/index.html` pour utiliser le lecteur local hors ligne.

### Gabi, l’assistant du budget

Ouvrez le robot en bas à droite depuis n’importe quelle page. Essayez **25 € de courses sur Revolut**. Gabi propose le compte, la catégorie et le reste après l’achat si une prévision existe. Choisissez **Revenu** pour saisir un salaire ou **Transfert** pour préparer un virement. La flèche ouvre la fiche à contrôler. Seul **Enregistrer** valide l’opération.

Pour un rappel, essayez **Rappelle-moi de payer le loyer le 5**. Le 5 désigne la prochaine occurrence, aujourd’hui inclus. Le point vert signale les échéances à venir, le compteur orange les éléments à vérifier aujourd’hui ou déjà passés. Ouvrez un rappel et cochez **Rappel terminé** pour le retirer de la liste de Gabi. Le calendrier permet de le réactiver.

Le traitement des phrases courtes est local. Les rappels sont visibles dans le site ouvert. **Paramètres → Assistant Gabi** permet de masquer le robot sur cet appareil.

[Aperçu sur mobile](docs/gabi-mobile.png) · [Aperçu sur ordinateur](docs/gabi-bureau.png)

### Fonctionnalités

| | Ce que vous pouvez faire |
| --- | --- |
| **Comptes et transferts** | Consultez le solde de chaque compte et enregistrez les transferts entre vos comptes. |
| **Revenus et dépenses** | Choisissez une prévision et consultez le reste avant de valider un achat. |
| **Budget** | Programmez un nouveau salaire ou loyer et réinitialisez les prévisions à partir du mois choisi. |
| **Épargne et dettes** | Fixez un objectif d’épargne et suivez vos versements et vos remboursements. |
| **Analyses** | Comparez les dépenses au budget par catégorie et suivez leur évolution jour par jour. |
| **Sauvegardes** | Exportez vos données dans un fichier JSON et restaurez-les sur un autre appareil. |

> **Exemple**  
> Vous mettez 100 € de côté pour un voyage. Enregistrez un transfert de votre compte courant vers votre livret et associez-le à votre objectif « Voyage ». Votre épargne progresse de 100 € et votre solde disponible baisse de 100 €. Le livret reste visible dans Comptes. Aucune dépense n’est ajoutée.

### Confidentialité

GBudget conserve vos données dans le navigateur de votre appareil. Elles ne sont pas synchronisées automatiquement entre vos appareils.

**Pensez à exporter une sauvegarde** avant d’effacer les données du navigateur ou de changer de téléphone. Le JSON simple et le CSV contiennent vos informations en clair. Vous pouvez aussi chiffrer votre espace et vos sauvegardes dans Paramètres. Conservez-le dans un endroit privé et ne le publiez pas sur GitHub.

---

### Première visite

La première visite ouvre la démo. Choisissez **Passer à mon budget** pour créer votre compte directement. L’accueil affiche le solde disponible, hors réserves et comptes liés aux objectifs d’épargne. Retrouvez le détail de chaque solde dans Comptes. Vous pouvez initialiser votre budget, choisir **Plus tard** ou **Revoir la démo**.

Pour vous entraîner, choisissez **Essayer le tutoriel**. Suivez les flèches dans **Préparer** puis **Suivre**. Les deux exercices sont fictifs. Dans votre espace, **Budget → Initialiser mon budget** vous accompagne page par page. Ajoutez vos sources de revenus et vos dépenses une à une. Choisissez **Autre** pour les nommer librement ou pour créer une catégorie. Dans le tutoriel, vous pouvez créer et modifier jusqu’à deux comptes fictifs. Le 1er, préparez le mois en cours. À partir du 2, préparez le mois suivant et indiquez seulement ce qu’il reste à recevoir ou à payer ce mois-ci. Retrouvez les explications dans **Guide → Mode d’emploi**. Au premier compte, vous pouvez indiquer votre nom d’utilisateur ou un pseudo. Modifiez-le ensuite dans **Paramètres → Préférences**. Chaque nouveau compte demande son nom, son solde daté et le choix d’inclure ce solde dans le budget. Le crayon dans Comptes permet de corriger les informations.

[Guide d’initialisation et exemple chiffré](docs/INITIALISATION.md) · [Aperçu du tutoriel](docs/tutoriel.png) · [Initialisation sur mobile](docs/initialisation.png)

### Démarrer

Avec Node 22.12 ou ultérieur, lancez `npm install` puis `npm run dev` dans le dossier du dépôt. Ouvrez le chemin /budget_manager/ indiqué par Vite. Le premier lancement utilise la démo si aucun ancien espace personnel n’est sélectionné. Choisissez Mode démo → Passer à mon budget.

- `npm test` exécute les tests métier. `npm run build` crée dist. `npm run preview` sert la livraison. `npm run smoke` vérifie dist dans Edge.
- [Installation](docs/INSTALLATION.md) · [Publication](docs/DEPLOYMENT.md) · [Confidentialité](docs/SECURITY.md) · [Sauvegardes](docs/BACKUP_RESTORE.md)
- [Architecture](docs/ARCHITECTURE.md) · [Données](docs/DATABASE.md) · [Calculs](docs/BUSINESS_RULES.md) · [Excel](docs/EXCEL_MAPPING.md) · [Design](docs/DESIGN_SYSTEM.md)
- [Tests](docs/TESTS.md) · [Avancement et limites](PROGRESS.md)

## English

**Manage your money, bring your goals to life.**

GBudget is a personal budgeting web app built with **Vue.js**. See all your accounts in one place, track your spending and work out how much you can save each month. No sign-up required.

Open **Guide → Vidéos** to watch the four French tutorials. Search the guide to jump to a chapter or copy a link to a specific moment.

### Features

| | What you can do |
| --- | --- |
| **Accounts and transfers** | Check individual balances and record transfers between your accounts. |
| **Income and expenses** | Select a planned item and see what will be left before saving a purchase. |
| **Budgeting** | Schedule a salary or rent change, or reset plans from a chosen month. |
| **Savings and debt** | Set savings goals and track your contributions and debt repayments. |
| **Insights** | Compare planned and actual spending by category and track daily progress. |
| **Backups** | Export your data to a JSON file and restore it on another device. |

> **Example**  
> You set aside €100 for a trip. Record a transfer from your current account to your savings account and link it to your travel goal. You’re €100 closer to your goal, your available balance decreases by €100 and the transfer doesn’t count as spending.

### Privacy

GBudget stores your data locally in your browser. It doesn’t automatically sync your data across devices.

**Export a backup** before clearing your browser data or switching phones. Plain JSON and CSV exports are unencrypted. You can also encrypt your local space and backups in Settings. Keep it private and never upload it to GitHub.

### First visit

The first visit opens the demo. Choose **Passer à mon budget** to set up your account right away. The home screen shows your available balance, excluding reserves and accounts linked to savings goals. You can plan now, defer setup or revisit the demo. Choose **Essayer le tutoriel** to practise without changing your data. Follow the arrows to plan a month and track payments. In your own space, open **Budget → Initialiser mon budget** to add income sources and expenses one at a time. Choose **Autre** for a custom name or category. The tutorial lets you try up to two fictional accounts. After the first day of the month, plan the next full month and enter only the amounts still due this month. Use **Guide → Mode d’emploi** to search the help topics. Enter an optional display name when creating your first account. You can edit it in **Paramètres → Préférences**. Set up each account with a name, dated opening balance and a choice of whether to include that balance in your monthly budget. Use the pencil in Comptes to edit it later.

### Getting started

Use Node 22.12 or later. Run `npm install`, then `npm run dev` and open the /budget_manager/ path shown by Vite. The interface is in French. Choose Mode démo → Passer à mon budget to start your own local space. Set the tracking date before recording historical activity.

Run `npm test` for unit tests, `npm run build` to generate dist and `npm run preview` to serve the production build. With Edge installed, `npm run smoke` checks the compiled app. Publish only dist under /budget_manager/. This app has no server-side recovery. Keep an encrypted backup and its password separately.
