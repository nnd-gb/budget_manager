# Sauvegarde et reprise

Dans Paramètres, choisir JSON pour une copie complète, ou saisir deux fois un mot de passe de dix caractères au moins puis Exporter chiffré. Le CSV est un extrait du journal, séparé par des points-virgules. Il ne peut pas restaurer un espace. Un rappel apparaît après trente jours sans export JSON personnel ou en l'absence de date d'export. Le navigateur ne confirme pas que le téléchargement a été conservé.


Pour restaurer, ouvrir l'espace souhaité, saisir le mot de passe du fichier si nécessaire, choisir Restaurer JSON. L'application contrôle version, dates, types, entiers, identifiants, relations, capital et retraits. Vérifier le récapitulatif. Une première confirmation déclenche le téléchargement du contenu actuel, sous sa protection actuelle. Vérifier cette copie avant la seconde confirmation. L'écriture remplace tout l'espace, sans fusion, et conserve la protection de destination. Pour revenir en arrière, restaurer le fichier avant-restauration.

## Ancienne version

À la première ouverture de chaque espace sans enregistrement Dexie, le dépôt lit finpilot_v1_demo ou finpilot_v1_own sur la même origine. fpMode choisit l'espace. La migration conserve les identifiants, calcule une origine de suivi à partir des plus anciennes dates disponibles et compare chaque solde avant et après. Les dates de création manquantes reprennent la date de l'opération. Les identifiants existants empêchent une seconde initialisation.

Les fichiers {version:1,db:…} utilisent le même convertisseur. Pour XAF ou XOF, les anciens centièmes doivent représenter des francs entiers. La migration refuse les fractions sans arrondi silencieux. En cas de rejet, conserver l'original, contrôler les références dans une copie et revenir à la référence vue-pages si nécessaire. Les anciennes clés ne sont jamais supprimées. Si l'origine change, exporter le JSON depuis l'ancien site et le restaurer sur le nouveau.
