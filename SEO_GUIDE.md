# Guide SEO - Torademy

## 🎯 Système 100% Automatique

Un système complet de gestion SEO a été ajouté à Torademy avec :
- ✅ **Contrôle admin** simple et intuitif
- ✅ **Désactivé par défaut** (site privé)
- ✅ **Totalement automatique** : Aucun fichier à télécharger/uploader
- ✅ **Temps réel** : robots.txt et sitemap.xml mis à jour instantanément

---

## 📦 Ce qui a été ajouté

### 1. Base de Données
✅ **Nouvelles tables créées** :
- `seo_settings` : Paramètres globaux SEO
- `page_seo_metadata` : Métadonnées par page (livre, cours, thème)

✅ **Par défaut** :
- SEO global : **DÉSACTIVÉ** (site non indexable)
- Aucune page n'est indexable tant que tu ne l'actives pas

### 2. Edge Functions Supabase (Automatiques)
- ✅ `/functions/v1/robots-txt` - Génère robots.txt dynamiquement
- ✅ `/functions/v1/sitemap-xml` - Génère sitemap.xml dynamiquement

### 3. Fichiers Créés
- ✅ `/src/hooks/useSEOSettings.js` - Hooks pour gérer le SEO
- ✅ `/src/components/seo/SEOHead.jsx` - Composant meta tags
- ✅ `/src/components/admin/SEOManager.jsx` - Panel admin SEO

### 4. Intégrations
✅ Composant `SEOHead` ajouté sur :
- Page d'accueil (Portal)
- Page de cours (LessonPage)
- Page de livre (BookLessons)

✅ Nouvelle section admin `/admin/seo`

---

## 🚀 Comment Utiliser (Super Simple !)

### Étape 1 : Accéder au Panel SEO
1. Connecte-toi en tant qu'admin
2. Va dans **Administration**
3. Clique sur l'onglet **SEO**

### Étape 2 : Activer le SEO Global
1. Dans la section "Paramètres Globaux"
2. Clique sur **"Activer"**
3. ✅ robots.txt et sitemap.xml sont mis à jour automatiquement !

### Étape 3 : Rendre des Pages Visibles

#### Pour les Livres :
1. Sélectionne les livres dans la liste (Ctrl/Cmd + clic)
2. Clique sur **"Rendre visible sur Google"**
3. ✅ Le sitemap.xml est mis à jour automatiquement !

#### Pour les Cours :
1. Sélectionne les cours dans la liste
2. Clique sur **"Rendre visible sur Google"**
3. ✅ Le sitemap.xml est mis à jour automatiquement !

#### Pour Rendre Invisible :
1. Dans la section "Pages Actuellement Indexables"
2. Clique sur **"Rendre invisible"** à côté de la page
3. ✅ Elle disparaît du sitemap automatiquement !

### Étape 4 : Soumettre à Google
1. Va sur [Google Search Console](https://search.google.com/search-console)
2. Ajoute ta propriété (torademy.com)
3. Soumets cette URL : `https://votre-supabase-url.supabase.co/functions/v1/sitemap-xml`
   - (L'URL exacte est affichée dans le panel admin)
4. ✅ Google va indexer automatiquement tes pages !

---

## 🔄 Système Automatique

### Comment ça marche ?

**Avant (compliqué)** :
1. Modifier la config SEO
2. Télécharger robots.txt
3. Uploader sur le serveur
4. Générer sitemap.xml
5. Télécharger sitemap.xml
6. Uploader sur le serveur

**Maintenant (automatique)** :
1. Tu changes dans l'admin → ✅ Tout se met à jour automatiquement !

### En détail :
- ✅ **robots.txt** : Edge Function Supabase qui lit la config en base
- ✅ **sitemap.xml** : Edge Function Supabase qui liste les pages indexables
- ✅ Quand tu actives/désactives → Fichiers mis à jour en temps réel
- ✅ Quand tu rends visible/invisible → Sitemap mis à jour instantanément

---

## 🔒 Sécurité

### Pages TOUJOURS Privées
Peu importe les paramètres SEO, ces pages restent privées :
- `/admin/*` - Panel d'administration
- `/profile` - Profils utilisateurs
- `/study-group/*` - Groupes d'étude
- `/login`, `/register`, `/reset-password` - Pages d'authentification

### Comment ça marche ?
1. **Par défaut** : Tout est privé (`Disallow: /` dans robots.txt)
2. **Meta robots** : `<meta name="robots" content="noindex, nofollow">`
3. **Activation sélective** : Tu choisis exactement ce qui est public
4. **Contrôle granulaire** : Tu peux rendre invisible n'importe quel livre/cours à tout moment

---

## 📊 Métadonnées SEO

Chaque page indexable a automatiquement :
- ✅ **Title** optimisé pour Google
- ✅ **Description** personnalisée
- ✅ **Keywords** pertinents
- ✅ **Open Graph** tags (partage Facebook, WhatsApp)
- ✅ **Twitter Card** tags
- ✅ **Canonical URL** pour éviter les duplicatas

---

## 📝 Checklist Complète

Quand tu veux activer le SEO en production :

- [ ] Aller dans `/admin/seo`
- [ ] Activer le SEO global
- [ ] Sélectionner les livres à rendre visibles
- [ ] Sélectionner les cours à rendre visibles
- [ ] Copier l'URL du sitemap affichée dans le panel
- [ ] Aller sur Google Search Console
- [ ] Soumettre l'URL du sitemap
- [ ] Attendre 24-48h pour l'indexation
- [ ] ✅ Terminé ! Tout le reste est automatique !

---

## 🐛 Dépannage

**Le site n'apparaît pas sur Google ?**
1. Vérifie que le SEO global est activé
2. Vérifie que des pages sont marquées "indexables"
3. Attends 24-48h après soumission à Google

**Comment vérifier que ça marche ?**
1. Va sur l'URL du robots.txt (affichée dans le panel)
2. Tu devrais voir "Allow: /" si le SEO est activé
3. Va sur l'URL du sitemap.xml (affichée dans le panel)
4. Tu devrais voir la liste de tes pages indexables

**Je veux cacher un livre/cours de Google**
1. Va dans "Pages Actuellement Indexables"
2. Clique sur "Rendre invisible"
3. ✅ C'est fait ! Le sitemap est mis à jour automatiquement

---

## 🎓 Exemple d'Utilisation

### Scénario : Tu veux rendre visible 10 livres

1. Va dans `/admin/seo`
2. Active le SEO global → ✅ robots.txt mis à jour
3. Sélectionne 10 livres dans la liste (Ctrl + clic)
4. Clique sur "Rendre visible sur Google" → ✅ sitemap.xml mis à jour avec 10 URLs
5. Copie l'URL du sitemap affiché
6. Va sur Google Search Console
7. Soumets l'URL du sitemap
8. ✅ Terminé ! Google va indexer tes 10 livres

### Plus tard : Tu veux cacher 2 livres

1. Va dans `/admin/seo`
2. Dans "Pages Actuellement Indexables", clique sur "Rendre invisible" pour les 2 livres
3. ✅ Terminé ! Le sitemap ne contient plus ces 2 livres

---

## 💡 Avantages du Système Automatique

✅ **Zéro manipulation de fichiers**
✅ **Mise à jour en temps réel**
✅ **Contrôle granulaire** (page par page)
✅ **Sécurité** (zones admin toujours protégées)
✅ **Simplicité** (tout dans un seul panel)
✅ **Réversible** (rendre invisible en 1 clic)

---

**Système créé le** : 17 novembre 2025
**État actuel** : ✅ Fonctionnel, 100% automatique, site privé par défaut
