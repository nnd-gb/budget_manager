export const videos = [
  {
    id: "01-comptes",
    title: "Créer le profil et les comptes",
    poster: "miniature-1-comptes.png",
    duration: 76,
    chapters: [
      {
        title: "Depuis la démo",
        time: 0,
        description:
          "Romuald est étudiant. Il va créer son espace personnel depuis la page d’accueil de la démo.",
      },
      {
        title: "Le profil",
        time: 10.167,
        description: "Entre le prénom et le nom du compte courant. Les quatre soldes de départ sont fictifs.",
      },
      {
        title: "Point de départ",
        time: 18.75,
        description:
          "Exemple au 1er décembre 2026, avant le salaire. Utilise ton solde du jour et saisis uniquement les opérations suivantes.",
      },
      {
        title: "Argent disponible",
        time: 28.667,
        description:
          "Le compte courant sert à payer le loyer et les achats. Choisis « Oui, je peux le dépenser ».",
      },
      {
        title: "Créer le budget",
        time: 36.25,
        description:
          "Vérifie le prénom sur l’accueil. Lance ensuite l’initialisation pour ajouter les trois autres comptes.",
      },
      {
        title: "Revolut",
        time: 44.25,
        description:
          "Ajoute Revolut pour les achats du quotidien. Son solde entre aussi dans le montant disponible.",
      },
      {
        title: "Livret Jeune",
        time: 51.583,
        description:
          "Pour le Livret Jeune de la Caisse d’Épargne, choisis « Non, je le garde de côté ». Son solde reste visible dans Comptes.",
      },
      {
        title: "Le PEA",
        time: 60.667,
        description: "Ajoute le plan d’épargne en actions de la même banque. Garde aussi son solde de côté.",
      },
      {
        title: "Quatre comptes",
        time: 67.583,
        description:
          "Deux comptes pour les dépenses et deux pour l’épargne. Le crayon permet de corriger un nom ou un solde avant de continuer.",
      },
    ],
  },
  {
    id: "02-initialisation",
    title: "Préparer le budget mensuel",
    poster: "miniature-2-budget.png",
    duration: 100,
    chapters: [
      {
        title: "Le salaire",
        time: 0,
        description:
          "Crée une source de revenus fixes. Choisis « Autre » pour nommer le salaire du job étudiant chez McDo.",
      },
      {
        title: "Chaque mois",
        time: 9.25,
        description:
          "Le salaire arrive sur le compte courant. Ici, on choisit le 1er du mois et on laisse la répétition activée.",
      },
      {
        title: "Aide familiale",
        time: 17.583,
        description:
          "Les 100 € des parents sont occasionnels. Sélectionne « Aucune pour le moment » et ajoute cette aide uniquement quand elle arrive.",
      },
      {
        title: "Le logement",
        time: 30.333,
        description:
          "Ajoute le loyer de 400 € dans Logement. Le 3 du mois est une échéance prise pour cet exemple.",
      },
      {
        title: "Le quotidien",
        time: 38.333,
        description:
          "Après le loyer et les 200 € d’épargne, il reste 500 € à répartir. Exemple de courses sur Revolut, 250 € par mois.",
      },
      {
        title: "Autres dépenses",
        time: 50.167,
        description:
          "Pour illustrer les 250 € restants, prévois 75 € de transports, 100 € de sorties et 75 € d’imprévus. Ces montants sont modifiables.",
      },
      {
        title: "Épargne de sécurité",
        time: 64.417,
        description:
          "Exemple de répartition des 200 € mensuels. Lie le premier objectif au Livret Jeune, avec 150 € par mois et une cible fictive de 1 200 €.",
      },
      {
        title: "Investissement",
        time: 76.917,
        description:
          "Affecte les 50 € restants au PEA. Coche Investissement. La cible de 600 € est un exemple.",
      },
      {
        title: "Vérifier le plan",
        time: 87.333,
        description:
          "1 100 € de salaire couvrent 900 € de dépenses et 200 € d’épargne. Le reste prévu est de 0 €. Les comptes ne sont pas encore débités.",
      },
    ],
  },
  {
    id: "03-transactions",
    title: "Enregistrer les opérations",
    poster: "miniature-3-operations.png",
    duration: 118.833,
    chapters: [
      {
        title: "Le salaire reçu",
        time: 0,
        description:
          "Dans Budget, utilise « Enregistrer le solde » sur la ligne Salaire McDo. Vérifie le montant et la date du versement.",
      },
      {
        title: "Le loyer",
        time: 12.5,
        description:
          "Retrouve le loyer dans le calendrier. Après le débit du 3 décembre, confirme les 400 € une seule fois.",
      },
      {
        title: "Vers Revolut",
        time: 21.167,
        description:
          "Depuis l’accueil, transfère 250 € du compte courant vers Revolut. L’argent reste disponible et le total des dépenses ne change pas.",
      },
      {
        title: "Vers le livret",
        time: 31.417,
        description:
          "Dans Épargne, ouvre le premier objectif. Vérifie les deux comptes et le montant de 150 €. Ce versement est un transfert lié à la réserve.",
      },
      {
        title: "Vers le PEA",
        time: 43,
        description:
          "Sur le second objectif, enregistre 50 € vers le PEA. Les deux versements donnent exactement 200 € d’épargne.",
      },
      {
        title: "Un ticket de caisse",
        time: 52.417,
        description:
          "Dans Transactions, choisis Courses. Pour un achat de 50 € sur Revolut, l’application calcule 200 € restants sur les 250 € prévus.",
      },
      {
        title: "En attente",
        time: 63.667,
        description:
          "Si le débit tarde, ouvre les options et coche « En attente ». Le montant est réservé dans la prévision et le solde bancaire reste inchangé.",
      },
      {
        title: "Confirmer le débit",
        time: 73.833,
        description:
          "Quand le paiement apparaît sur le relevé, ouvre la même opération. Décoche « En attente » et enregistre. Tu évites un doublon.",
      },
      {
        title: "Aide des parents",
        time: 84,
        description:
          "Cette fois, Romuald reçoit 100 €. Dans Ajouter, sélectionne Revenu puis Autre. Nomme la source « Aide des parents » sans créer de répétition.",
      },
      {
        title: "Vérifier le journal",
        time: 95.833,
        description:
          "Le journal rassemble les opérations. Utilise les filtres pour retrouver un compte ou une catégorie, puis ouvre la ligne à corriger.",
      },
      {
        title: "Contrôle des soldes",
        time: 105.25,
        description:
          "350 € sur le compte courant et 200 € sur Revolut donnent 550 € disponibles. Les 200 € du livret et du PEA sont à part.",
      },
    ],
  },
  {
    id: "04-analyses-et-guide",
    title: "Analyser et gérer son budget",
    poster: "miniature-4-analyses.png",
    duration: 139.167,
    chapters: [
      {
        title: "Répartition",
        time: 0,
        description:
          "Dans Analyses, compare les dépenses par catégorie. Ici, 400 € de loyer et 50 € de courses donnent 450 € dépensés sur les 900 € prévus.",
      },
      {
        title: "Le rythme du mois",
        time: 12.167,
        description:
          "Déplace le curseur du suivi. Le loyer compte le jour prévu. Les dépenses sans échéance sont réparties sur les jours du mois.",
      },
      {
        title: "Les écarts",
        time: 22.083,
        description:
          "Sélectionne Alimentation pour retrouver le ticket de 50 €. Tu peux revenir dans Analyses et consulter aussi le bilan annuel.",
      },
      {
        title: "Un changement futur",
        time: 31.583,
        description:
          "Dans Budget, utilise « Changer le montant ». Exemple fictif de salaire à 1 200 € dès mars 2027. On annule pour garder le salaire de Romuald.",
      },
      {
        title: "Repartir de zéro",
        time: 43.417,
        description:
          "Réinitialiser efface les prévisions à partir du mois choisi, y compris les futures révisions. Ici, on ferme la fenêtre sans rien supprimer.",
      },
      {
        title: "Sauvegarde",
        time: 53.917,
        description:
          "Dans Paramètres, exporte le budget en JSON. Le CSV sert au journal. Pour une copie protégée, choisis l’export chiffré et conserve le mot de passe.",
      },
      {
        title: "Personnalisation",
        time: 67.833,
        description:
          "Les catégories peuvent avoir leurs propres icônes et sous-catégories. Ouvre Musique pour voir les choix possibles.",
      },
      {
        title: "Revoir la démo",
        time: 76.083,
        description:
          "Ouvre la démo pour découvrir les autres fonctions. Les opérations de Camille et Alex restent séparées du budget de Romuald.",
      },
      {
        title: "Dettes et couple",
        time: 85.167,
        description:
          "La démo montre un prêt et le partage des dépenses communes. Romuald reste en gestion individuelle, sans dette ajoutée.",
      },
      {
        title: "Le guide intégré",
        time: 95.75,
        description:
          "Le guide propose un exercice d’initialisation et une simulation de suivi. Ces exemples sont indépendants des quatre comptes de Romuald.",
      },
      {
        title: "Exercice libre",
        time: 105.667,
        description:
          "Dans cet exercice, on part de 500 €, on valide 20 € de courses puis on transfère 100 € vers le livret. Le disponible passe à 380 €.",
      },
      {
        title: "Trouver une réponse",
        time: 117.333,
        description:
          "Dans le mode d’emploi, recherche « loyer ». Utilise le bouton sous la réponse pour rejoindre directement la rubrique concernée.",
      },
      {
        title: "Retour à Romuald",
        time: 126.75,
        description:
          "Reviens dans ton espace et vérifie le prénom. Romuald retrouve 550 € disponibles et ses objectifs dans Épargne.",
      },
    ],
  },
];
export const videoRoot = import.meta.env.BASE_URL + (import.meta.env.DEV ? "docs/romuald/" : "tutoriels/");
