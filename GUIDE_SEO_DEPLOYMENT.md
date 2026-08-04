# Guide de Déploiement SEO pour Torademy

## ✅ Ce qui a été fait

### 1. Edge Functions (Supabase) - DÉPLOYÉES ✅

Les edge functions suivantes sont maintenant **publiques et fonctionnelles** :

- **sitemap.xml** : `https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/sitemap-xml`
  - Contient des centaines de pages indexables (livres, leçons, thèmes)
  - Mise à jour automatique depuis la base de données

- **robots.txt** : `https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/robots-txt`
  - Accessible publiquement
  - Dirige Google vers le sitemap

- **prerender** : `https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender`
  - Génère du HTML complet pour les bots
  - Inclut titre, description, résumé et texte intégral de chaque leçon
  - Fonctionne pour /lesson/[id], /book/[id] et la page d'accueil

### 2. Système de détection des bots

Fichiers mis à jour :
- `bot-detector.php` : Détecte Googlebot et redirige vers l'edge function prerender
- `.htaccess` : Redirige tous les bots vers bot-detector.php

---

## 🚀 Étapes de Déploiement

### Étape 1 : Vérifier que les fichiers sont sur le serveur

Connectez-vous à votre serveur et vérifiez que ces fichiers sont présents à la racine :

```bash
ls -la /path/to/torademy/
# Vous devez voir :
# - bot-detector.php
# - .htaccess (ou .htaccess-new)
# - index.html
```

### Étape 2 : Activer le bon .htaccess

Si vous avez `.htaccess-new`, **renommez-le** :

```bash
cd /path/to/torademy/
mv .htaccess .htaccess.backup
mv .htaccess-new .htaccess
```

### Étape 3 : Vérifier que PHP fonctionne

Testez que bot-detector.php est accessible :

```bash
curl -A "Googlebot" https://torademy.com/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571
```

**Résultat attendu** : Vous devez voir du HTML avec le titre "Melakhim 1 Chapitre 10" et le résumé complet.

### Étape 4 : Vérifier les headers

```bash
curl -I -A "Googlebot" https://torademy.com/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571
```

**Cherchez** : `X-Prerendered: true` dans les headers.

Si vous voyez `X-Prerendered: failed`, cela signifie que PHP n'arrive pas à joindre l'edge function Supabase.

---

## 🔍 Tests Importants

### Test 1 : Edge function directement

```bash
curl https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571
```

✅ **Attendu** : HTML complet avec titre, description, résumé

### Test 2 : Via le serveur avec Googlebot

```bash
curl -A "Googlebot" https://torademy.com/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571
```

✅ **Attendu** : Même HTML que le test 1

### Test 3 : Via le serveur avec un navigateur normal

```bash
curl https://torademy.com/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571
```

✅ **Attendu** : Le shell React (index.html) sans contenu

---

## 📊 Configuration Google Search Console

### 1. Soumettre le sitemap

1. Allez sur [Google Search Console](https://search.google.com/search-console)
2. Sélectionnez votre propriété `torademy.com`
3. Menu **Sitemaps** → **Ajouter un sitemap**
4. Entrez : `https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/sitemap-xml`
5. Cliquez sur **Envoyer**

### 2. Tester l'indexation de pages spécifiques

1. Menu **Inspection d'URL**
2. Entrez une URL de leçon : `https://torademy.com/lesson/1e435e2b-c0ec-4668-916f-e0ebcfdb6571`
3. Cliquez sur **Tester l'URL en direct**
4. Vérifiez que Google voit bien :
   - Le titre de la leçon
   - La description complète
   - Le résumé
   - Le contenu
5. Cliquez sur **Demander une indexation**

Répétez pour 5-10 de vos pages les plus importantes.

### 3. Vérifier le robots.txt

1. Dans Google Search Console, allez dans **Paramètres** → **Exploration**
2. Vérifiez que `robots.txt` est accessible
3. URL : `https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/robots-txt`

---

## 🐛 Dépannage

### Problème : Le prerender ne fonctionne pas

**Symptômes** : Google voit une page vide ou le shell React

**Solutions** :

1. Vérifiez que `bot-detector.php` est à la racine du site
2. Vérifiez que `.htaccess` contient la règle de redirection des bots
3. Testez manuellement :
   ```bash
   curl -A "Googlebot" https://torademy.com/lesson/TEST_ID
   ```
4. Vérifiez les logs PHP sur votre serveur

### Problème : "X-Prerendered: failed"

**Cause** : PHP n'arrive pas à joindre l'edge function Supabase

**Solutions** :

1. Vérifiez que `file_get_contents()` n'est pas désactivé sur votre hébergement
2. Vérifiez que votre serveur peut faire des requêtes HTTPS sortantes
3. Testez depuis le serveur :
   ```bash
   php -r "echo file_get_contents('https://cpwfgiqanzcomixsijqc.supabase.co/functions/v1/prerender?path=/lesson/test');"
   ```

### Problème : Sitemap vide dans Google Search Console

**Causes possibles** :

1. Le SEO n'est pas activé dans l'admin
2. Aucune page n'est marquée comme indexable

**Solution** :

1. Allez sur `https://torademy.com/admin/seo`
2. Activez le SEO global
3. Sélectionnez les pages à indexer
4. Attendez 1h que le sitemap se mette à jour
5. Re-soumettez le sitemap dans Google Search Console

---

## 📈 Suivi et Résultats

### Semaine 1

- ✅ Soumettre le sitemap
- ✅ Demander l'indexation de 10 pages importantes
- ✅ Vérifier que Google peut crawler les pages

### Semaine 2-3

- Vérifier le nombre de pages indexées dans Search Console
- Surveiller les erreurs de crawl
- Ajuster le sitemap si nécessaire

### Mois 1

- Analyser les performances de recherche
- Vérifier les mots-clés qui génèrent du trafic
- Optimiser les meta descriptions si nécessaire

---

## 📝 Checklist Complète

- [ ] bot-detector.php est à la racine du site
- [ ] .htaccess est configuré correctement
- [ ] Test 1 : Edge function fonctionne directement
- [ ] Test 2 : bot-detector.php redirige bien les bots
- [ ] Test 3 : Les utilisateurs normaux voient le SPA React
- [ ] Sitemap soumis dans Google Search Console
- [ ] 10 pages importantes demandées pour indexation
- [ ] SEO activé dans l'admin Torademy
- [ ] Pages indexables sélectionnées dans l'admin

---

## 🎯 Résultat Attendu

**Avant** :
- Google voit une page vide (shell React)
- 0 pages indexées
- Aucun contenu dans les résultats de recherche

**Après (sous 2-4 semaines)** :
- Google voit le contenu complet de chaque leçon
- Des centaines de pages indexées
- Les leçons apparaissent dans les résultats de recherche avec titre, description et résumé
- Augmentation du trafic organique

---

## ❌ Ce dont vous N'AVEZ PAS besoin

- ❌ Migrer vers Next.js
- ❌ Changer votre stack technique
- ❌ Reconstruire l'application
- ❌ Ajouter un serveur Node.js

Votre système actuel (React + Vite + Prerendering) est parfait pour le SEO !
