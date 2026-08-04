# Comment Tester Votre Configuration SEO

## Votre URL Supabase

✅ **Déjà configurée** : `https://cpwfgiqanzcomixsijqc.supabase.co`

Cette URL est automatiquement utilisée par :
- Le fichier `.htaccess`
- Le fichier `bot-detector.php`
- L'edge function de prerendering

## Tests à Effectuer

### Test 1 : Vérifier que PHP fonctionne

Sur votre serveur web, créez un fichier `test-php.php` :

```php
<?php
phpinfo();
?>
```

Visitez : `https://torademy.com/test-php.php`

- **Si vous voyez une page avec les infos PHP** → PHP est activé ✅
- **Si vous téléchargez le fichier ou voyez le code** → PHP n'est pas activé ❌

**Si PHP n'est pas activé**, la solution actuelle (contenu statique dans index.html) fonctionnera quand même, mais le prerendering dynamique ne sera pas disponible.

### Test 2 : Tester avec curl (simule Googlebot)

```bash
curl -A "Googlebot" https://torademy.com/
```

**Ce que vous devriez voir** :
- HTML complet avec les titres, descriptions
- Liste des fonctionnalités
- Contenu visible (pas juste une div vide)

### Test 3 : Tester une page de leçon

```bash
curl -A "Googlebot" https://torademy.com/lesson/[ID_DUNE_LECON]
```

**Avec PHP actif** : Vous verrez le HTML généré par l'edge function avec le contenu de la base de données

**Sans PHP** : Vous verrez le contenu statique de index.html

### Test 4 : Google Search Console

1. Allez sur https://search.google.com/search-console
2. Sélectionnez votre propriété "torademy.com"
3. Cliquez sur "Inspection d'URL" dans le menu de gauche
4. Entrez une URL : `https://torademy.com/lesson/[ID]`
5. Cliquez sur "Tester l'URL en direct"
6. Attendez le résultat
7. Cliquez sur "Afficher la page testée" > "HTML"

**Ce que vous devriez voir** : Du contenu, pas juste `<div id="root"></div>`

### Test 5 : Outil de test des Rich Results

https://search.google.com/test/rich-results

Entrez une URL de leçon et vérifiez :
- Les données structurées sont détectées
- Le titre et la description apparaissent
- Pas d'erreurs

## Vérifier l'Edge Function

Testez directement l'edge function :

```bash
curl -A "Googlebot" "https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/"
```

Vous devriez voir le HTML de la page d'accueil.

Pour une leçon spécifique :

```bash
curl -A "Googlebot" "https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/lesson/123"
```

(Remplacez 123 par un vrai ID de leçon)

## Que Faire Si...

### PHP n'est pas disponible

**Solution 1** : Demandez à votre hébergeur d'activer PHP
**Solution 2** : Utilisez Cloudflare Workers (voir SEO_SPA_SOLUTION.md)
**Solution 3** : Le contenu statique dans index.html fonctionne déjà !

### L'edge function ne retourne rien

1. Vérifiez que vous utilisez un vrai ID de leçon
2. Vérifiez que la leçon existe dans votre base de données
3. Consultez les logs Supabase : https://app.supabase.com > Votre projet > Logs > Edge Functions

### Google ne voit toujours rien

1. Attendez 2-3 jours (Google recrawle progressivement)
2. Soumettez vos URLs importantes via Search Console
3. Vérifiez le robots.txt : https://torademy.com/robots.txt
4. Vérifiez le sitemap : https://torademy.com/sitemap.xml

## Monitoring Continu

### Chaque Semaine

1. **Google Search Console** > Couverture
   - Nombre de pages indexées
   - Erreurs éventuelles

2. **Performance**
   - Impressions dans les résultats de recherche
   - Clics
   - Position moyenne

3. **Expérience**
   - Core Web Vitals
   - Signaux d'expérience sur la page

### Chaque Mois

1. Analyser les requêtes qui apportent du trafic
2. Optimiser les descriptions des contenus populaires
3. Ajouter du contenu pour les requêtes importantes

## Commandes Utiles

```bash
# Tester comme Googlebot
curl -A "Googlebot" https://torademy.com/

# Tester comme Bingbot
curl -A "bingbot" https://torademy.com/

# Voir les headers de réponse
curl -I https://torademy.com/

# Tester le prerendering direct
curl -A "Googlebot" "https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/"

# Vérifier si PHP est disponible
curl https://torademy.com/test-php.php
```

## Prochaines Étapes

1. ✅ Déployer les modifications sur votre serveur
2. ✅ Tester avec les commandes ci-dessus
3. ✅ Soumettre quelques URLs importantes dans Search Console
4. ✅ Attendre 3-7 jours
5. ✅ Vérifier l'indexation dans Search Console
6. 📊 Analyser les résultats et optimiser

## Support

Si après 2 semaines les résultats ne sont pas satisfaisants :
1. Envoyez-moi les résultats des tests ci-dessus
2. Partagez les captures d'écran de Google Search Console
3. On pourra explorer des solutions plus avancées (SSR, etc.)

---

**Note** : Le contenu statique dans index.html fonctionne IMMÉDIATEMENT, même sans PHP. Le prerendering avec PHP est un bonus pour avoir des pages encore plus optimisées.
