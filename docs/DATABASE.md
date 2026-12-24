# Données locales

Dexie ouvre FinPilotDB, schéma 1, table spaces indexée par id (demo ou own). Chaque enregistrement contient revision et content. Le contenu est une sauvegarde v2 ou une enveloppe chiffrée v2. Le choix d'une seule table permet une écriture atomique du journal et des paramètres sans exposer de catégories ni d'index nominatifs quand le chiffrement est actif.

| Collection logique | Champs structurants | Relations |
|---|---|---|
| Profil et paramètres | profile, partner, share, couple, currency, start | Un foyer par espace |
| accounts | id, name, bank, color, start, begin, owner, exclude, archived | Titulaire 0, 1 ou 2 pour le commun |
| tx | id, kind, value, date, m, cat, sub, wait, interest, created, updated | account obligatoire, to pour les mouvements internes, goal et debt selon le type |
| custom et tags | Noms, icon, subs | Nom immuable utilisé par le journal v1. Les sous-catégories restent libres |
| plans | m, rec, until, day, value, kind, cat, sub | Compte proposé et objectif facultatifs |
| goals | start, target, begin, date, investment | Compte lié facultatif. Les investissements sont des objectifs identifiés par un indicateur |
| debts | start, target, rate, monthly, day, date | Historique lié par tx.debt |
| reminders | name, date, value | Aucun effet bancaire |

Les identifiants sont uniques à travers les collections métier d'un espace. Un compte utilisé peut être archivé. Son solde et son historique restent inclus. Les références empêchent les suppressions invalides. Les montants dérivés ne sont pas stockés.

Les lectures se font en mémoire par espace. Le dépôt vérifie la révision sous transaction Dexie avant remplacement. En cas de conflit, recharger avant de ressaisir. Pour les gros historiques, mesurer le coût de la sérialisation complète avant d'introduire une partition par exercice. Une évolution structurelle passera par une nouvelle version Dexie et une migration du format dans unpack après déverrouillage.

localStorage conserve fpMode, fpBackup et fpTimeout. Les anciennes clés sont lues au premier accès seulement. Les détails de reprise figurent dans BACKUP_RESTORE.md.

## Initialisation mensuelle

Le schéma Dexie reste inchangé. Le champ facultatif `plans[].sub` précise le nom de la dépense dans la catégorie `cat`. Les anciennes lignes restent lisibles. Les brouillons restent en mémoire et disparaissent à la sortie du parcours. Les lignes confirmées utilisent `plans` avec `kind` (1 revenu, 0 dépense, 3 épargne), `fixed`, `rec`, `m`, `day`, `account` et, pour l’épargne, `goal`. Les anciens revenus sans indicateur fixe restent libellés « Revenu ». Les compléments du mois courant sont des lignes ordinaires avec `rec: false`.

Les noms personnalisés de sources de revenus restent dans les prévisions et le journal. Les catégories de dépenses supplémentaires rejoignent `custom` et les projets créés rejoignent `goals` dans le même enregistrement que les prévisions. Aucun mouvement n’est ajouté à `tx`. Le premier compte et son profil sont enregistrés ensemble avant les prévisions. Le nom d’utilisateur utilise le champ existant `profile`. Le partenaire utilise `partner`. Les valeurs historiques « Moi » et « Partenaire » restent des libellés de remplacement. Le tutoriel conserve son propre nom en mémoire.

## État des rappels

Le champ booléen facultatif `done` des rappels vaut faux par défaut. Les anciennes sauvegardes restent lisibles. Un rappel terminé demeure dans le calendrier et disparaît de la liste de Gabi. La clé locale `gbudget:assistant` conserve uniquement la visibilité du raccourci.
