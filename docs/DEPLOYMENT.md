# Publication

Le dépôt cible est budget_manager. En production, Vite et le routeur utilisent /budget_manager/ avec des routes telles que #/epargne. La racine du manifeste et le périmètre du service worker sont relatifs à ce répertoire.

1. Valider `npm test` puis `npm run build` et `npm run preview`. Ouvrir /budget_manager/ sur le port indiqué.
2. Pour une livraison manuelle, publier uniquement le contenu de dist à la racine de la source Pages du dépôt budget_manager. Vérifier index.html, assets, vendor, manifeste, WebP et sw.js. dist est fourni localement et ignoré par Git.
3. Pour le workflow, sélectionner GitHub Actions comme source Pages. Une fois la publication autorisée, une mise à jour de main ou un déclenchement manuel lancera npm ci, les tests, le build et la publication de dist. Le dépôt local n'a pas été publié par cette intervention.
4. Pour changer le chemin, adapter base dans vite.config.ts, le script smoke et reconstruire. Exporter le budget avant de changer d'origine.

scripts/cache.mjs calcule une version sur les fichiers et le worker. À l'installation, tous les fichiers compilés sont préchargés. Le worker propose de recharger une nouvelle version et ne supprime que les anciens caches de son périmètre. IndexedDB est indépendant de ce cache. Si l'installation échoue, vérifier les URL et le contexte HTTPS ou localhost. Ne pas supprimer le stockage du site sans sauvegarde.
