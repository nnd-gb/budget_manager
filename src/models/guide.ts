export const topics = [
  {
    title: "Bien démarrer",
    icon: "Wallet",
    articles: [
      {
        q: "Comment utiliser Gabi pour noter une dépense ou créer un rappel ?",
        page: 4,
        steps: [
          "Ouvre le petit robot en bas à droite. Essaie « 25 € de courses sur Revolut » ou « cinéma 12 hier ». Vérifie le compte, la date et la catégorie, puis enregistre.",
          "Pour un rappel, écris « rappelle-moi de payer le loyer demain » ou choisis Rappel. Tu peux aussi indiquer « le 5 » pour viser le prochain 5 du mois. Vérifie la date. Le compteur signale les éléments à vérifier aujourd’hui ou déjà passés.",
          "Gabi affiche les rappels et les opérations en attente jusqu’à leur traitement, ainsi que les échéances prévues sur sept jours avant et après aujourd’hui. Pour terminer un rappel, ouvre-le et coche Rappel terminé. Tu peux le réactiver dans Calendrier.",
          "Gabi fonctionne sur cet appareil, pendant ta visite. Il n’envoie aucune notification quand le site est fermé. Paramètres → Assistant Gabi permet de masquer ou rétablir le raccourci.",
        ],
      },
      {
        q: "Où regarder les vidéos de Romuald ?",
        page: 10,
        steps: [
          "Depuis l’accueil de la démo, choisis Vidéos. Tu peux aussi ouvrir Guide puis Vidéos depuis ton espace.",
          "Sélectionne un épisode ou cherche un sujet, comme le loyer, pour rejoindre le chapitre correspondant. Les sous-titres français sont disponibles dans le lecteur.",
        ],
      },
      {
        q: "Comment créer mon premier compte ou ajouter une banque ?",
        page: 2,
        steps: [
          "Depuis la démo, choisis Passer à mon budget. Renseigne ton prénom, le nom du compte, ton solde et sa date.",
          "Pour un compte supplémentaire, ouvre Comptes puis Ajouter. Indique si son solde est disponible ou gardé de côté.",
        ],
      },
      {
        q: "Puis-je passer le tutoriel et préparer mon budget plus tard ?",
        page: 0,
        steps: [
          "Depuis la démo, choisis « Passer à mon budget » sur l’accueil ou « Passer le tutoriel » dans le guide. À la fin de la préparation fictive, tu peux aussi passer directement à ton budget sans faire l’exercice de suivi.",
          "Crée ton premier compte. L’accueil affiche ton solde dès la validation. Choisis « Initialiser mon budget » ou « Plus tard » pour commencer à enregistrer tes opérations.",
          "Pour reprendre, ouvre Budget → Initialiser mon budget. Pour revoir les exemples, choisis « Revoir la démo » en bas de l’accueil. « Passer à mon budget » te ramène à tes données personnelles.",
        ],
      },
      {
        q: "Je commence en cours de mois. Que dois-je saisir ?",
        page: 2,
        steps: [
          "Choisis « Passer à mon budget » depuis la démo. Si tu as déjà quitté le formulaire, ouvre Comptes → Ajouter depuis le menu Plus ou le menu mobile.",
          "Donne un nom au compte puis recopie le solde de ton relevé et sa date. Pour le premier compte, vérifie aussi la devise. Évite de saisir ton numéro de compte.",
          "Indique si ce solde peut servir aux dépenses. Ajoute tes autres comptes de la même façon. Si le loyer est déjà débité, ne le ressaisis pas. Prévois seulement les paiements qui restent.",
        ],
      },
      {
        q: "Où changer mon nom d’utilisateur ?",
        page: 8,
        steps: [
          "Au premier compte, tu peux choisir un prénom ou un pseudo. Le nom du compte est séparé, par exemple Compte courant.",
          "Dans Paramètres → Préférences, modifie le nom d’utilisateur, puis enregistre. Tu peux aussi activer Gérer à deux et renseigner le nom du partenaire.",
          "Changer de nom actualise l’accueil et les titulaires. Les noms de tes sources de revenus déjà enregistrées restent inchangés.",
          "Le nom fictif du tutoriel reste dans l’exercice.",
        ],
      },
      {
        q: "Comment corriger, archiver ou retirer un compte ?",
        page: 2,
        steps: [
          "Dans Comptes, utilise le crayon. Tu peux modifier le nom, la date, le solde initial et le report. Corriger le solde initial recalcule tout l’historique.",
          "Pour arrêter d’utiliser le compte, coche « Archiver ce compte ». L’archivage conserve son historique et ne change pas sa participation au solde disponible. La suppression est bloquée si un autre élément l’utilise.",
        ],
      },
      {
        q: "Comment regrouper Netflix et Amazon sans mélanger leurs paiements ?",
        page: 3,
        steps: [
          "Dans les dépenses fixes ou variables, ajoute Netflix puis Amazon sur deux lignes. Associe la catégorie Abonnements aux deux.",
          "Pour personnaliser le nom, choisis Autre. Pour une nouvelle catégorie, choisis Autre dans le second menu et saisis son nom.",
          "Dans Transactions, sélectionne directement la dépense prévue. Son nom et sa catégorie figurent sur la même ligne. Depuis Budget, Enregistrer le solde reprend les deux automatiquement.",
        ],
      },
      {
        q: "Comment choisir mes catégories et mes icônes ?",
        page: 8,
        steps: [
          "Dans Paramètres → Catégories, sélectionne Musique, Imprévus ou Abonnements en ligne, ou ajoute une catégorie.",
          "Choisis une icône. Sépare les sous-catégories par des virgules. Dans Transactions, tu retrouveras ces suggestions après avoir choisi la catégorie.",
        ],
      },
      {
        q: "Comment gérer un budget en couple ?",
        page: 8,
        steps: [
          "Dans Paramètres, active « Gérer à deux ». Indique les deux noms et ta part du commun, puis enregistre.",
          "Crée les comptes individuels et le compte commun. Pour les comptes existants, utilise le crayon et choisis le titulaire. Après chaque salaire, note un transfert de chaque compte personnel vers le commun.",
          "Dans Plus → Couple, le commun apparaît une seule fois. La part de chacun est détaillée. Vous utilisez le même espace sur cet appareil, sans synchronisation.",
        ],
      },
    ],
  },
  {
    title: "Préparer le mois",
    icon: "CalendarDays",
    articles: [
      {
        q: "Comment initialiser mon budget si le mois a déjà commencé ?",
        page: 3,
        steps: [
          "Après ton premier compte, choisis « Initialiser mon budget » sur l’accueil si tu souhaites préparer le mois. Retrouve-le dans Budget → Initialiser mon budget. Le 1er, tu prépares le mois en cours. Les autres jours, tu prépares le mois suivant.",
          "Ajoute tes sources de revenus fixes, puis variables, une à une. Fais de même pour tes dépenses fixes, tes dépenses variables et tes objectifs. Tu peux passer une étape vide.",
          "À l’étape de transition, indique seulement ce qui reste à recevoir, payer ou épargner en plus des opérations déjà notées. Laisse vide ce qui est déjà réglé.",
          "Vérifie le récapitulatif. Après validation, tu restes sur le mois en cours pour noter les mouvements réels. Le bouton « Voir le budget de… » ouvre le mois suivant. Ne recrée pas tes soldes le 1er.",
        ],
      },
      {
        q: "Et si je n’ai aucune source de revenus variables ?",
        page: 3,
        steps: [
          "Coche « Aucune pour le moment » dans les revenus variables. Tu peux décocher la case avant de terminer pour reprendre les lignes saisies.",
          "Si tu prévois ensuite une prime ou une mission, ouvre Budget, choisis le mois puis « Ajouter un revenu variable ». Indique la source et le montant. Tu peux corriger la ligne avec Modifier.",
          "Le jour du versement, enregistre le revenu réel une seule fois depuis la prévision ou dans Transactions.",
        ],
      },
      {
        q: "Comment distinguer deux salaires et une prime ?",
        page: 3,
        steps: [
          "Dans les revenus fixes, ajoute une source et choisis « Autre » pour saisir Salaire A. Recommence pour Salaire B. Dans les revenus variables, sélectionne Prime.",
          "Les montants fixes sont répétés par défaut. Pour une prime incertaine, indique une estimation prudente sans répétition ou ajoute-la plus tard. Une fois l’argent reçu, utilise la même catégorie dans Transactions.",
        ],
      },
      {
        q: "Dans quel ordre prévoir mes revenus et mes dépenses ?",
        page: 3,
        steps: [
          "Sélectionne le mois dans Budget. Ajoute les revenus encore attendus, puis les charges fixes comme le loyer et les abonnements. Choisis leur compte et leur jour d’échéance.",
          "Ajoute une limite par catégorie de dépenses variables, par exemple 80 € pour Alimentation. Termine par l’épargne prévue, selon ce que tu peux mettre de côté.",
          "Une prévision ne déplace aucun argent. Pour le réalisé, enregistre les paiements quand ils ont lieu.",
        ],
      },
      {
        q: "Comment programmer une promotion, un nouveau loyer ou réinitialiser mon budget ?",
        page: 3,
        steps: [
          "Dans Budget, trouve la prévision mensuelle puis choisis « Changer le montant ». Saisis le nouveau montant et le premier mois concerné. Les mois précédents restent inchangés.",
          "Pour repartir de zéro, choisis « Réinitialiser le budget ». Vérifie le mois avant de confirmer. Toutes les prévisions à partir de ce mois seront supprimées, y compris les futures modifications.",
          "Les comptes, les transactions et les objectifs restent en place. Sélectionne « Ajouter » pour créer les nouvelles prévisions.",
        ],
      },
      {
        q: "Comment répéter une prévision et changer un seul mois ?",
        page: 3,
        steps: [
          "Dans Budget → Ajouter, coche « Répéter tous les mois ». Indique le premier mois et, si nécessaire, le dernier.",
          "Sur un mois ultérieur, clique sur « Ce mois seul » pour une exception. La récurrence reprend ensuite. « Modifier la série » agit sur la prévision d’origine.",
        ],
      },
      {
        q: "Où voir mes prélèvements et ajouter un rappel ?",
        page: 4,
        steps: [
          "Renseigne le jour d’échéance dans Budget. Dans Calendrier, sélectionne un jour pour afficher ses opérations, ses échéances et ses rappels.",
          "Utilise « Ajouter un rappel » pour un événement à ne pas oublier. Il ne modifie aucun solde. Pour enregistrer une opération ce jour-là, utilise « Ajouter ».",
        ],
      },
    ],
  },
  {
    title: "Suivre mes opérations",
    icon: "ArrowLeftRight",
    articles: [
      {
        q: "Comment enregistrer un achat ou un remboursement ?",
        page: 1,
        steps: [
          "Dans Transactions, touche une dépense prévue ou utilise Ajouter. Vérifie le mois et choisis la dépense dans la liste. Les prévisions passent en premier.",
          "Si tu as prévu 300 € pour Alimentation et déjà dépensé 80 €, un achat de 50 € laisse 170 €. Vérifie le compte et la date réelle avant de valider. Les autres options se trouvent sous le libellé.",
          "Pour un retour en magasin, choisis « Remboursement reçu » et la catégorie d’origine. La dépense nette diminue.",
          "Utilise la recherche et les filtres pour retrouver une ligne. Ouvre-la pour la corriger ou la supprimer.",
        ],
      },
      {
        q: "Mon salaire arrive le 28. Quel mois choisir ?",
        page: 1,
        steps: [
          "Sélectionne Revenu et le compte crédité. Si la paie reçue le 28 janvier finance février, conserve le 28 janvier comme date réelle et choisis février comme mois budgétaire.",
          "Le solde bancaire augmente en janvier. Les revenus du budget augmentent en février. Inutile de ressaisir le salaire.",
        ],
      },
      {
        q: "Quand décocher « En attente » ?",
        page: 1,
        steps: [
          "Si le paiement n’apparaît pas encore sur ton relevé, ouvre les autres options et coche « En attente ». Une date future le fait automatiquement. Il est visible dans Comptes mais reste hors du réel.",
          "Dès que le paiement est débité, filtre Transactions sur « En attente ». Ouvre la ligne, vérifie le montant et la date, décoche la case puis enregistre.",
        ],
      },
      {
        q: "Comment valider mon loyer sans le compter deux fois ?",
        page: 3,
        steps: [
          "Si aucune opération n’existe, utilise « Enregistrer le solde » sur la prévision de loyer. Vérifie le compte, la date et le montant avant d’enregistrer.",
          "Si le loyer existe déjà dans Transactions, ouvre cette ligne. Pour tes courses, enregistre chaque ticket au fil du mois dans la même catégorie que la prévision.",
        ],
      },
    ],
  },
  {
    title: "Épargne et dettes",
    icon: "PiggyBank",
    articles: [
      {
        q: "Comment créer un objectif ou un investissement ?",
        page: 5,
        steps: [
          "Crée d’abord le livret dans Comptes. Choisis de garder son solde de côté si tu ne veux pas le dépenser.",
          "Dans Épargne → Nouvel objectif, indique la cible, la part déjà épargnée et la date souhaitée. Lie le livret. Coche « Investissement » si nécessaire.",
          "Si le livret contient déjà 300 €, tu peux affecter ces 300 € à l’objectif sans nouvelle transaction. Ne les attribue pas en entier à plusieurs objectifs.",
        ],
      },
      {
        q: "Comment transférer ou retirer de l’argent ?",
        page: 0,
        steps: [
          "Sur l’accueil, clique sur Transfert. Sélectionne le compte débité puis le compte crédité. Pour un virement interne ordinaire, laisse l’objectif vide.",
          "Dans la vidéo, Romuald transfère 250 € de son compte courant vers Revolut. Les deux comptes sont disponibles, le total reste donc identique.",
          "Pour épargner, associe l’objectif au même transfert. Avec 100 € vers le livret, le courant baisse de 100 €, le livret et l’objectif gagnent 100 €. Le solde disponible baisse de 100 €, sans créer de dépense.",
          "Pour reprendre de l’épargne, ouvre Épargne → Retirer et saisis un montant positif. Vérifie que le livret est débité et le courant crédité.",
        ],
      },
      {
        q: "Comment suivre un prêt et ses intérêts ?",
        page: 6,
        steps: [
          "Dans Dettes → Ajouter, indique le capital initial et ce que tu as déjà remboursé. Pour 5 000 € empruntés et 3 800 € restants, saisis 1 200 € déjà remboursés.",
          "Ajoute le taux annuel, la mensualité, le jour et la fin prévue. Pour chaque paiement, saisis la mensualité entière et sa part d’intérêts.",
          "Sur 120 € versés dont 20 € d’intérêts, le compte baisse de 120 € et le capital restant de 100 €. Les intérêts futurs sont estimés.",
        ],
      },
    ],
  },
  {
    title: "Vérifier et protéger",
    icon: "ShieldCheck",
    articles: [
      {
        q: "Où sont mes livrets et mes réserves ?",
        page: 2,
        steps: [
          "L’accueil affiche les comptes disponibles. Dans Comptes, tu peux toujours consulter chaque solde, y compris les réserves.",
          "Pour mettre un compte de côté, utilise le crayon puis coche « Garder ce solde de côté ». Décoche cette option pour le réintégrer.",
          "Un compte lié à un objectif dans Épargne reste hors du solde disponible tant que le lien existe. Épargne additionne seulement les montants affectés aux projets. Le journal complet reste accessible dans Transactions.",
        ],
      },
      {
        q: "Pourquoi mon solde diffère-t-il du reste à dépenser ?",
        page: 0,
        steps: [
          "Le solde disponible additionne les comptes utilisables à la date réelle, hors réserves et comptes liés aux objectifs d’épargne. Le report reprend les soldes inclus au départ du mois budgétaire.",
          "Le reste à vivre correspond aux revenus moins les dépenses nettes. Le reste à dépenser tient compte du report et des virements vers ou depuis les comptes mis de côté.",
          "La fin de mois estimée retire ensuite les dépenses prévues encore à payer. Vérifie aussi les attentes sans prévision dans Comptes.",
        ],
      },
      {
        q: "Comment lire les graphiques du budget ?",
        page: 7,
        steps: [
          "Dans Analyses, compare les parts prévues et dépensées par catégorie. Sélectionne une catégorie pour retrouver ses transactions.",
          "Déplace le curseur du suivi pour comparer le cumul des dépenses au montant prévu à cette date. Une facture compte à son échéance et les dépenses sans date sont réparties sur tous les jours du mois.",
          "Une avance sur le rythme prévu peut simplement venir d’un achat effectué plus tôt. Vérifie le total du mois avant d’ajuster ton budget.",
        ],
      },
      {
        q: "Que vérifier chaque semaine et en fin de mois ?",
        page: 7,
        steps: [
          "Chaque semaine, compare les comptes au relevé, valide les attentes débitées, puis consulte les échéances et les dépassements dans Budget.",
          "À la fin du mois, compare prévu et réel. Dans Analyses, ouvre une catégorie pour retrouver ses opérations et examine le bilan annuel.",
          "Passe au mois suivant avec le sélecteur. Les soldes se recalculent automatiquement. Cherche les oublis ou doublons avant de modifier un solde initial.",
        ],
      },
      {
        q: "Comment sauvegarder, restaurer ou verrouiller mon budget ?",
        page: 8,
        steps: [
          "Tes données restent dans ce navigateur. Dans Paramètres, exporte régulièrement une sauvegarde JSON. Le CSV sert à lire les transactions.",
          "Pour un fichier chiffré, saisis et confirme son mot de passe avant l’export. Pour restaurer, saisis le mot de passe du fichier si nécessaire, puis choisis « Restaurer JSON ». Vérifie l’espace et la copie avant de confirmer.",
          "Dans ton espace personnel, « Chiffrer mon espace » protège les données locales. L’œil masque seulement les montants à l’écran. Conserve le mot de passe ailleurs, il ne peut pas être récupéré.",
        ],
      },
    ],
  },
];
