<h1 align="center">Budget_manager : FinPilot</h1>

<p align="center">
  <a href="#français">Français</a> · <a href="#english">English</a>
</p>

## Français

**Gérez votre argent, donnez vie à vos projets.**

FinPilot est une application web de gestion de budget personnel développée avec **Vue.js**. Retrouvez vos comptes au même endroit, suivez vos dépenses et voyez combien vous pouvez mettre de côté chaque mois. Vous pouvez commencer sans inscription.

### Fonctionnalités

| | Ce que vous pouvez faire |
| --- | --- |
| **Comptes et transferts** | Consultez le solde de chaque compte et enregistrez les transferts entre vos comptes. |
| **Revenus et dépenses** | Classez vos opérations par catégorie et retrouvez-les par compte ou par mois. |
| **Budget** | Prévoyez vos revenus et vos dépenses, puis comparez vos prévisions aux montants réels. |
| **Épargne et dettes** | Fixez un objectif d’épargne et suivez vos versements et vos remboursements. |
| **Analyses** | Visualisez l’évolution de votre solde et la répartition de vos dépenses. |
| **Sauvegardes** | Exportez vos données dans un fichier JSON et restaurez-les sur un autre appareil. |

> **Exemple**  
> Vous mettez 100 € de côté pour un voyage. Enregistrez un transfert de votre compte courant vers votre livret et associez-le à votre objectif « Voyage ». Votre épargne progresse de 100 €, votre solde total reste identique et aucune dépense n’est ajoutée.

### Confidentialité

FinPilot conserve vos données dans le navigateur de votre appareil. Elles ne sont pas synchronisées automatiquement entre vos appareils.

**Pensez à exporter une sauvegarde** avant d’effacer les données du navigateur ou de changer de téléphone. Le JSON simple et le CSV contiennent vos informations en clair. Vous pouvez aussi chiffrer votre espace et vos sauvegardes dans Paramètres. Conservez-le dans un endroit privé et ne le publiez pas sur GitHub.

---

### Démarrer

Avec Node 22.12 ou ultérieur, lancez `npm install` puis `npm run dev` dans le dossier du dépôt. Ouvrez le chemin /budget_manager/ indiqué par Vite. Le premier lancement utilise la démo si aucun ancien espace personnel n’est sélectionné. Choisissez Mode démo → Passer à mon budget.

- `npm test` exécute les tests métier. `npm run build` crée dist. `npm run preview` sert la livraison. `npm run smoke` vérifie dist dans Edge.
- [Installation](docs/INSTALLATION.md) · [Publication](docs/DEPLOYMENT.md) · [Confidentialité](docs/SECURITY.md) · [Sauvegardes](docs/BACKUP_RESTORE.md)
- [Architecture](docs/ARCHITECTURE.md) · [Données](docs/DATABASE.md) · [Calculs](docs/BUSINESS_RULES.md) · [Excel](docs/EXCEL_MAPPING.md) · [Design](docs/DESIGN_SYSTEM.md)
- [Tests](docs/TESTS.md) · [Avancement et limites](PROGRESS.md)

## English

**Manage your money, bring your goals to life.**

FinPilot is a personal budgeting web app built with **Vue.js**. See all your accounts in one place, track your spending and work out how much you can save each month. No sign-up required.

### Features

| | What you can do |
| --- | --- |
| **Accounts and transfers** | Check individual balances and record transfers between your accounts. |
| **Income and expenses** | Categorize transactions and filter them by account or month. |
| **Budgeting** | Plan your income and spending, then compare your budget with actual amounts. |
| **Savings and debt** | Set savings goals and track your contributions and debt repayments. |
| **Insights** | See how your balance changes over time and where your money goes. |
| **Backups** | Export your data to a JSON file and restore it on another device. |

> **Example**  
> You set aside €100 for a trip. Record a transfer from your current account to your savings account and link it to your travel goal. You’re €100 closer to your goal, your total balance stays the same and the transfer doesn’t count as spending.

### Privacy

FinPilot stores your data locally in your browser. It doesn’t automatically sync your data across devices.

**Export a backup** before clearing your browser data or switching phones. Plain JSON and CSV exports are unencrypted. You can also encrypt your local space and backups in Settings. Keep it private and never upload it to GitHub.

### Getting started

Use Node 22.12 or later. Run `npm install`, then `npm run dev` and open the /budget_manager/ path shown by Vite. The interface is in French. Choose Mode démo → Passer à mon budget to start your own local space. Set the tracking date before recording historical activity.

Run `npm test` for unit tests, `npm run build` to generate dist and `npm run preview` to serve the production build. With Edge installed, `npm run smoke` checks the compiled app. Publish only dist under /budget_manager/. This app has no server-side recovery. Keep an encrypted backup and its password separately.
