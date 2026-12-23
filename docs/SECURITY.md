# Confidentialité

Le budget personnel est initialement en clair dans IndexedDB. Activer le chiffrement dans Paramètres et conserver une copie chiffrée séparée. Le bouton œil masque les montants affichés. Il ne protège ni les formulaires, ni les graphiques, ni les exports.

Web Crypto dérive une clé AES-GCM de 256 bits par PBKDF2 SHA-256, 600 000 itérations, sel aléatoire de 16 octets par création de clé. Chaque écriture utilise un nouveau vecteur aléatoire de 12 octets. La clé non exportable reste dans la fermeture du store pendant la session. Le verrouillage retire la référence, vide l'état du budget et ferme l'éditeur. Le délai réglable est contrôlé aussi au retour de veille. L'exécution de JavaScript peut être suspendue par le navigateur.

Un mot de passe perdu sans autre sauvegarde rend les données chiffrées inaccessibles. Le mot de passe d'un export peut être différent de celui de l'espace. Une erreur de déchiffrement laisse les données en place. Il n'existe aucun service de récupération.

Le verrouillage ne ferme pas une session déjà ouverte ailleurs. Fermer les autres onglets avant de changer de protection. Les anciennes clés v1, les copies exportées en clair et les traces du stockage antérieur ne sont pas effacées. Le navigateur peut évincer le stockage. Ne jamais saisir de codes bancaires.

Utiliser une origine dédiée. Plusieurs projets USERNAME.github.io partagent l'origine malgré leurs chemins. Un script malveillant de même origine ou une extension privilégiée peut accéder au stockage ou à une session déverrouillée. Pour plusieurs utilisateurs du même appareil, employer des profils distincts du navigateur. Les deux titulaires du mode couple partagent un espace et les mêmes droits. Aucun audit de sécurité externe n'a été effectué.
