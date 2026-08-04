# Guide de Déploiement et Vérification SEO - Torademy

## Problème Identifié

Google Search Console voit un HTML simplifié sans le contenu statique SEO qui se trouve dans votre fichier `dist/index.html`. Cela indique que **les fichiers déployés sur votre serveur ne sont pas à jour**.

## Solution Complète

### Étape 1 : Déployer les Nouveaux Fichiers

1. **Build local (déjà fait)**
   ```bash
   npm run build
   ```

2. **Uploader le contenu du dossier `/dist` sur votre serveur**

   Assurez-vous de remplacer **tous** les fichiers, notamment :
   - `index.html` (le plus important pour le SEO)
   - Tous les fichiers dans `/dist/assets/`
   - `robots.txt`
   - `sitemap.xml`

   **Important** : Ne pas oublier de vérifier que les permissions des fichiers permettent leur lecture par le serveur web.

3. **Vérifier les fichiers .htaccess et bot-detector.php**

   Ces fichiers doivent être à la racine de votre serveur :
   - `.htaccess` - Configuration Apache pour le routing des bots
   - `bot-detector.php` - Script PHP qui intercepte les bots
   - `index.html` - Le fichier principal avec le contenu SEO

### Étape 2 : Déployer l'Edge Function Supabase

L'edge function `prerender` a été mise à jour avec un contenu SEO enrichi identique à `index.html`.

**Déploiement automatique** :
Cette fonction sera déployée automatiquement si vous utilisez le système de déploiement Supabase.

**Vérification** :
Testez l'edge function directement :
```bash
curl "https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/"
```

Vous devriez voir le HTML complet avec tous les meta tags et le contenu statique.

### Étape 3 : Vérifications Essentielles

#### Test 1 : Vérifier le fichier index.html déployé

Accédez directement à votre fichier :
```
https://torademy.com/index.html
```

Dans le code source (clic droit > Afficher le code source), vous devez voir :
- Les balises meta complètes (lignes 8-26)
- Le script JSON-LD (lignes 28-40)
- Le div `#static-content` avec tout le contenu (lignes 50-98)

Si vous ne voyez pas ce contenu, le fichier n'est pas à jour sur le serveur.

#### Test 2 : Simuler un bot avec curl

```bash
curl -A "Googlebot" https://torademy.com/
```

Vous devriez voir le HTML complet avec le contenu statique. Si ce n'est pas le cas :
- Vérifier que `.htaccess` est bien uploadé
- Vérifier que `bot-detector.php` est présent
- Vérifier que PHP est activé sur le serveur

#### Test 3 : Test avec un vrai user agent

```bash
curl -A "Mozilla/5.0" https://torademy.com/
```

Cela doit aussi retourner le HTML avec le contenu statique (pas l'edge function).

### Étape 4 : Vider les Caches

Après le déploiement, videz tous les caches :

1. **Cache du CDN/Proxy (si applicable)**
   - Cloudflare : Purge Cache
   - OVH : Vider le cache CDN
   - Autre CDN : Consulter la documentation

2. **Cache du navigateur**
   - Ouvrir en navigation privée
   - Ou faire Ctrl+Shift+R (force reload)

3. **Cache Google**
   - Google Search Console > Inspection d'URL
   - Entrer `https://torademy.com`
   - Cliquer sur "Tester l'URL en direct"

### Étape 5 : Demander une Réindexation Google

1. Aller sur [Google Search Console](https://search.google.com/search-console)
2. Sélectionner votre propriété (torademy.com)
3. Aller dans "Inspection d'URL"
4. Entrer `https://torademy.com`
5. Cliquer sur "Demander une indexation"

Répéter pour vos pages les plus importantes :
- `https://torademy.com/lesson/[id-important]`
- `https://torademy.com/book/[id-important]`

## Vérification Finale

### Checklist de Déploiement

- [ ] Le dossier `/dist` complet est uploadé sur le serveur
- [ ] Le fichier `.htaccess` est présent à la racine
- [ ] Le fichier `bot-detector.php` est présent à la racine
- [ ] PHP est activé sur le serveur (vérifier avec `php --version`)
- [ ] L'edge function prerender est déployée sur Supabase
- [ ] Test curl avec Googlebot montre le contenu complet
- [ ] Le cache CDN/proxy est vidé
- [ ] Réindexation demandée sur Google Search Console

### Commandes de Test Complètes

```bash
# Test 1 : Fichier index.html direct
curl https://torademy.com/index.html | grep "static-content"

# Test 2 : Avec user-agent bot
curl -A "Googlebot" https://torademy.com/ | grep "static-content"

# Test 3 : Avec user-agent normal
curl -A "Mozilla/5.0" https://torademy.com/ | grep "static-content"

# Test 4 : Edge function Supabase
curl "https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/" | grep "Torademy"

# Test 5 : Vérifier que bot-detector.php existe
curl -I https://torademy.com/bot-detector.php
```

Tous ces tests doivent réussir.

## Résultats Attendus

### Avant

Le HTML vu par Google :
```html
<!DOCTYPE html>
<html lang="fr"><head>
  <link rel="icon" href="...">
  <meta name="viewport" content="...">
  <title>Torademy - L'académie Torah</title>
  <script src="/assets/index-Q6o74Ks9.js"></script>
</head>
<body>
  <div id="root"></div>
</body></html>
```

### Après

Le HTML vu par Google :
```html
<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8">
  <title>Torademy - Plateforme d'étude de Torah en ligne | Cours et Leçons</title>
  <meta name="description" content="Torademy est votre académie...">
  <meta name="keywords" content="torah, talmud, halakha...">
  <!-- + 20 autres meta tags -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    ...
  }
  </script>
</head>
<body>
  <div id="root">
    <div id="static-content">
      <header>
        <h1>Torademy - Plateforme d'étude de Torah en ligne</h1>
        ...
      </header>
      <main>
        <section>
          <h2>Découvrez nos cours de Torah</h2>
          <p>Étudiez le Talmud, la Halakha...</p>
        </section>
        <!-- + 3 autres sections avec contenu riche -->
      </main>
    </div>
  </div>
</body>
</html>
```

## Monitoring et Suivi

### Semaine 1-2

- Vérifier Google Search Console tous les 2-3 jours
- Surveiller l'augmentation du nombre de pages indexées
- Vérifier que les meta descriptions apparaissent dans les résultats

### Semaine 3-4

- Analyser les performances de recherche
- Identifier les pages les plus performantes
- Optimiser les meta descriptions des pages importantes

### Mois 2-3

- Suivre l'évolution du classement pour les mots-clés cibles
- Ajouter plus de contenu statique si nécessaire
- Créer des landing pages pour les sujets populaires

## Support et Dépannage

### Problème : Google voit toujours l'ancien HTML

**Causes possibles** :
1. Les fichiers ne sont pas uploadés correctement
2. Le cache n'est pas vidé
3. Google n'a pas encore re-crawlé le site

**Solutions** :
1. Re-télécharger tous les fichiers `/dist`
2. Vider tous les caches (CDN, navigateur)
3. Attendre 48-72h et demander une nouvelle indexation

### Problème : bot-detector.php ne fonctionne pas

**Causes possibles** :
1. PHP n'est pas activé sur le serveur
2. Le fichier n'est pas à la racine
3. Les permissions du fichier sont incorrectes

**Solutions** :
1. Vérifier avec votre hébergeur que PHP est activé
2. S'assurer que le fichier est à la racine (même niveau que index.html)
3. Modifier les permissions : `chmod 644 bot-detector.php`

### Problème : L'edge function ne répond pas

**Causes possibles** :
1. La fonction n'est pas déployée
2. L'URL Supabase est incorrecte dans .htaccess

**Solutions** :
1. Vérifier que la fonction existe dans le dashboard Supabase
2. Vérifier la variable `VITE_SUPABASE_URL` dans .htaccess

## Contact et Assistance

Si après 2 semaines les résultats ne s'améliorent pas :
1. Vérifier les logs du serveur web
2. Utiliser l'outil de test des résultats enrichis de Google
3. Consulter un expert SEO spécialisé en SPA

## Résumé des Modifications Apportées

1. ✅ Ajout de contenu statique complet dans index.html
2. ✅ Mise à jour de l'edge function prerender avec meta tags complets
3. ✅ Configuration .htaccess pour rediriger les bots
4. ✅ Script bot-detector.php pour gérer les requêtes des bots
5. ✅ Meta tags Open Graph et Twitter Cards
6. ✅ Données structurées JSON-LD
7. ✅ Sitemap et robots.txt optimisés

**Votre site est maintenant prêt pour un SEO optimal** ! Il suffit de déployer les fichiers sur le serveur et de suivre les étapes de vérification ci-dessus.
