# Guide : Recherche Vectorielle et Téléchargements Offline

Ce guide explique les nouvelles fonctionnalités ajoutées à Torademy.

## 1. Recherche Vectorielle avec IA

### Qu'est-ce que c'est ?
La recherche vectorielle utilise l'intelligence artificielle (OpenAI) pour comprendre le sens de votre recherche, pas seulement les mots-clés. Cela permet de trouver des cours même si vous utilisez des synonymes ou des phrases différentes.

### Ce qui a été créé

#### Base de données (Migration)
- **Extension pgvector activée** : Permet le stockage de vecteurs dans PostgreSQL
- **Colonne `embedding`** ajoutée à la table `lessons` : Stocke les embeddings (1536 dimensions)
- **Index HNSW** : Accélère les recherches vectorielles
- **Fonction `search_lessons_semantic`** : Recherche les cours par similarité sémantique
- **Table `lesson_embeddings_log`** : Suit les embeddings générés

#### Edge Functions
1. **`ai-search`** (`/functions/v1/ai-search`)
   - Prend une requête texte
   - Génère un embedding via OpenAI
   - Recherche les cours similaires
   - Retourne les résultats triés par pertinence

2. **`generate-embeddings`** (`/functions/v1/generate-embeddings`)
   - Génère les embeddings pour les cours
   - Peut traiter des cours spécifiques ou en batch
   - Enregistre les logs de génération

#### Frontend
- **Hook `useVectorSearch`** : Hook React pour utiliser la recherche vectorielle
- Prêt à être intégré dans les composants de recherche

### Comment utiliser

```javascript
import { useVectorSearch } from './hooks/useVectorSearch';

function SearchComponent() {
  const { searchLessons, isSearching, results } = useVectorSearch();

  const handleSearch = async (query) => {
    const results = await searchLessons(query, {
      matchCount: 20,
      similarityThreshold: 0.3
    });
  };

  return (
    // Votre UI de recherche
  );
}
```

### Configuration requise
Vous devez configurer la variable d'environnement `OPENAI_API_KEY` dans Supabase :
1. Allez sur votre dashboard Supabase
2. Paramètres > Edge Functions > Secrets
3. Ajoutez `OPENAI_API_KEY` avec votre clé API OpenAI

### Générer les embeddings
Pour générer les embeddings de vos cours existants, vous devez appeler l'edge function :

```javascript
// Générer pour tous les cours sans embedding (batch de 10)
const { generateEmbeddings } = useVectorSearch();
await generateEmbeddings(null, 10);

// Générer pour des cours spécifiques
await generateEmbeddings(['lesson-id-1', 'lesson-id-2']);
```

**Note**: La génération d'embeddings coûte environ $0.02 par million de tokens avec OpenAI text-embedding-3-small.

---

## 2. Système de Téléchargement Offline

### Qu'est-ce que c'est ?
Permet aux utilisateurs de télécharger des cours (audio + PDF) pour les consulter hors ligne sur l'app mobile.

### Ce qui a été créé

#### Service Offline (`src/lib/services/offlineService.js`)
- Télécharge et stocke les fichiers MP3 et PDF
- Gère le cache local (localStorage + Filesystem sur mobile)
- Suit les cours téléchargés avec leurs métadonnées
- Calcule les statistiques d'espace utilisé

#### Hook React (`src/hooks/useOfflineLesson.js`)
- Hook simple pour gérer les téléchargements
- Fonctions : `downloadLesson`, `deleteLesson`, `isLessonOffline`, etc.

#### Composants UI

1. **`OfflineManager`** (`/offline`)
   - Page de gestion des téléchargements
   - Liste tous les cours téléchargés
   - Affiche l'espace utilisé
   - Permet de supprimer des cours

2. **`DownloadButton`**
   - Bouton intégré dans le header de chaque cours
   - Télécharge le cours d'un clic
   - Affiche l'état (disponible offline / télécharger)

### Comment ça fonctionne

#### Sur mobile (Capacitor)
- Les fichiers sont stockés dans le système de fichiers natif
- Utilise `@capacitor/filesystem`
- Les fichiers persistent même après fermeture de l'app

#### Sur web
- Les fichiers sont encodés en base64 et stockés dans localStorage
- Limité par la capacité du navigateur (~5-10 MB)

### Accès aux fonctionnalités

#### Pour les utilisateurs
1. **Télécharger un cours** :
   - Ouvrir un cours
   - Cliquer sur le bouton "Télécharger"
   - Le cours est maintenant disponible hors ligne

2. **Gérer les téléchargements** :
   - Menu utilisateur > "Téléchargements"
   - Voir tous les cours téléchargés
   - Supprimer des cours
   - Voir l'espace utilisé

#### Pour les développeurs

```javascript
import { useOfflineLesson } from './hooks/useOfflineLesson';

function MyComponent() {
  const {
    offlineLessons,      // Liste des cours offline
    offlineStats,        // Statistiques (count, totalSizeMB)
    downloadLesson,      // Télécharger un cours
    deleteLesson,        // Supprimer un cours
    isLessonOffline,     // Vérifier si un cours est offline
    getOfflineLesson,    // Récupérer les données d'un cours offline
  } = useOfflineLesson();

  // Télécharger un cours
  await downloadLesson(lesson);

  // Vérifier si un cours est disponible offline
  const isOffline = await isLessonOffline(lessonId);

  // Récupérer un cours offline
  const offlineLesson = await getOfflineLesson(lessonId);
  // offlineLesson.audioData contient l'audio en base64
  // offlineLesson.pdfData contient les PDFs en base64
}
```

---

## 3. Améliorations apportées

### Bandeau de dédicace
- Maintenant visible pour tous les utilisateurs (connectés et non connectés)
- Popup de connexion si l'utilisateur clique sans être connecté

### Prières spirituelles (SpiritualReminders)
- Composant maintenant affiché dans l'app
- Prière d'entrée au Beth Hamidrash (une fois par jour)
- Prière de sortie (au départ de l'app)
- Boutons stylisés avec gradient bleu

---

## 4. Prochaines étapes suggérées

### Pour la recherche vectorielle
1. Générer les embeddings pour tous vos cours existants
2. Intégrer `useVectorSearch` dans votre barre de recherche
3. Créer une UI pour basculer entre recherche classique et vectorielle
4. Monitorer les coûts OpenAI

### Pour le système offline
1. Tester sur un appareil mobile réel
2. Ajouter une limite de téléchargements simultanés
3. Ajouter une barre de progression pour les téléchargements
4. Implémenter une synchronisation automatique

### Optimisations futures
1. Compression des fichiers avant stockage
2. Téléchargement en arrière-plan
3. Mise en cache intelligente (précharger les cours populaires)
4. Support du téléchargement par groupe d'étude

---

## 5. Dépendances ajoutées

```json
{
  "@capacitor/filesystem": "latest"
}
```

---

## 6. Fichiers créés

### Recherche vectorielle
- `supabase/migrations/[timestamp]_enable_vector_search.sql`
- `supabase/functions/ai-search/index.ts`
- `supabase/functions/generate-embeddings/index.ts`
- `src/hooks/useVectorSearch.js`

### Système offline
- `src/lib/services/offlineService.js`
- `src/hooks/useOfflineLesson.js`
- `src/components/offline/OfflineManager.jsx`
- `src/components/offline/DownloadButton.jsx`

### Modifications
- `src/App.jsx` : Route `/offline` ajoutée
- `src/components/layout/Header.jsx` : Lien "Téléchargements" ajouté au menu
- `src/components/lesson/LessonHeader.jsx` : Bouton de téléchargement intégré
- `src/components/lesson/LessonViewer.jsx` : Bandeau dédicace visible pour tous
- `src/components/SpiritualReminders.jsx` : Améliorations visuelles

---

## Support

Pour toute question ou problème, veuillez créer une issue ou contacter l'équipe de développement.
