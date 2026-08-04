# Torademy - Context et Documentation Complète

## Vue d'ensemble

**Torademy** est une plateforme d'apprentissage Torah moderne et complète, conçue pour faciliter l'étude juive avec des outils numériques avancés. La plateforme combine des cours audio/vidéo, des textes, des fonctionnalités communautaires et des outils de suivi personnalisés.

## Stack Technique

### Frontend
- **React 18** - Framework UI principal
- **Vite** - Build tool et dev server
- **React Router v6** - Routing client-side
- **TailwindCSS** - Styling et design system
- **Framer Motion** - Animations et transitions
- **Lucide React / Heroicons** - Icônes

### Backend & Infrastructure
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication
  - Row Level Security (RLS)
  - Edge Functions
  - Storage pour médias
- **Capacitor** - Wrapper natif pour iOS/Android

### State Management & Data Fetching
- **Zustand** - State management léger (audio player)
- **React Query (TanStack Query)** - Gestion cache et requêtes async
- **React Hook Form** - Gestion des formulaires

### Médias & Documents
- **WaveSurfer.js** - Visualisation audio avancée
- **PDF.js** - Rendu PDF natif
- **HTML2Canvas** - Capture d'écran pour partage

### Autres Librairies
- **date-fns** - Manipulation de dates
- **@hebcal/core** - Calculs du calendrier hébraïque
- **react-hot-toast** - Notifications toast
- **react-confetti** - Animations de célébration

---

## Architecture de la Base de Données

### Tables Principales

#### Utilisateurs & Auth
- **auth.users** (Supabase Auth) - Utilisateurs système
- **user_settings** - Préférences utilisateur
  - Langue (fr/he)
  - Notifications
  - Suivi de temps activé
- **user_preferences** - Préférences étendues (localStorage + DB)
- **user_activity_log** - Log d'activités utilisateur

#### Contenu
- **themes** - Thématiques de cours (Halakha, Hashkafa, etc.)
- **books** - Livres (hiérarchie parent-enfant pour volumes/tomes)
- **chapters** - Chapitres dans les livres
- **lessons** - Cours individuels
  - Texte, audio, vidéo, PDF
  - Tags, descriptions, résumés
  - Embeddings pour recherche vectorielle
  - Support multilingue (français/hébreu)
- **authors** - Auteurs/Rabbins

#### Progression & Engagement
- **lesson_progress** - Progression utilisateur par cours
  - Statut (complété, en cours)
  - Temps d'écoute
  - Positions audio sauvegardées
- **lesson_stats** - Statistiques globales des cours
  - Compteurs d'écoutes, vues, téléchargements
- **bookmarks** - Favoris utilisateur
- **lesson_comments** - Commentaires sur les cours

#### Groupes d'Étude
- **study_groups** - Groupes d'étude collaboratifs
  - Public/privé
  - Objectif, deadline
  - Propriétaire et membres
- **study_group_members** - Membres des groupes
- **study_group_lessons** - Cours assignés aux groupes
- **user_study_group_lessons** - Attribution cours → utilisateur

#### Seder Yomi (Programme Quotidien)
- **seder_yomi_programs** - Programmes personnalisés
- **seder_yomi_schedules** - Planning quotidien
- **seder_yomi_progress** - Suivi de progression

#### Azkara (Commémorations)
- **azkarot** - Dates de commémoration calculées
  - Support grégorien et hébraïque
  - Périodes (7 jours, 30 jours, 11 mois, Yahrzeit)
  - Traditions (Sefarade/Ashkenaze)

#### KLCJ (Kollel Local)
- **klcj_courses** - Cours du Kollel
- **klcj_teachers** - Enseignants
- **klcj_schedules** - Horaires et planning

#### Hazara (Révision)
- **hazara_settings** - Configuration de révision
- **hazara_schedules** - Planning de révisions
- **hazara_progress** - Suivi des révisions

#### Gamification
- **user_points** - Système de points
- **user_achievements** - Succès débloqués
- **achievements** - Définitions des succès
- **user_streaks** - Séries d'activité

#### Heshbon (Time Tracking) ⏱️
- **time_tracking_sessions** - Sessions de suivi de temps
  - Activités: Torah, Tefila, Travail, Repas, Loisirs, Dodo
  - Catégories: Kodesh, Life, Rest
  - Tracking manuel et automatique (audio/vidéo)
  - Lien optionnel vers lesson_id

#### Recherche Vectorielle
- **lesson_embeddings** - Vecteurs pour recherche sémantique
- **lesson_embeddings_generation_log** - Log de génération
- **search_settings** - Configuration recherche (admin)

#### Administration
- **admin_announcements** - Annonces système
- **banners** - Bannières promotionnelles
- **seo_settings** - Configuration SEO
- **error_reports** - Rapports d'erreurs utilisateurs

---

## Fonctionnalités Principales

### 1. Recherche & Découverte

#### Recherche Hybride (Vectorielle + FTS)
- **Recherche sémantique** via embeddings (modèle GTE-small, 384 dimensions)
- **Full-Text Search** avec PostgreSQL + trigrams
- **Boost intelligent** pour les nombres (ex: "michna broura tome 3")
- **Recherche par livre, auteur, tag, question**
- Edge Function `ai-search` pour embeddings en temps réel

#### Navigation
- Par **thématiques** (Halakha, Hashkafa, Parasha, etc.)
- Par **livres** (hiérarchie parent-enfant)
- Par **tags** dynamiques
- **Recherche textuelle** dans les contenus
- **Recommandations personnalisées** basées sur l'historique

### 2. Lecteur de Cours

#### Audio
- **WaveSurfer.js** avec forme d'onde visuelle
- Sauvegarde automatique de la position
- Vitesse de lecture ajustable (0.5x à 2x)
- Volume et mute
- Tracking d'écoute automatique
- **Global Audio Player** persistant entre pages

#### Vidéo
- Lecteur HTML5 natif
- Support YouTube embeddings
- Fullscreen

#### PDF
- **PDF.js** pour rendu natif
- Navigation par pages
- Zoom et recherche dans le document

#### Texte
- Support markdown/HTML
- Intégration avec Sefaria API (optionnelle)
- Affichage bilingue (français/hébreu)

### 3. Progression & Gamification

#### Suivi Personnel
- **Cours complétés** avec dates
- **Cours en cours** avec reprise automatique
- **Temps total d'étude**
- **Streaks** (séries consécutives)
- **Points d'expérience** et niveaux

#### Achievements (Succès)
- Débloqués automatiquement selon milestones
- Catégories: apprentissage, communauté, consistance
- Célébrations animées (confetti)

#### Dédicaces (Dedications)
- Dédier l'étude d'un cours à quelqu'un
- Objectif personnel associé
- Historique des dédicaces

### 4. Groupes d'Étude Collaboratifs

#### Création de Groupes
- **Public** ou **privé**
- Sélection de livres à étudier
- Deadline optionnelle
- Lien de partage unique

#### Gestion des Membres
- Ajout par email ou nom
- Attribution de cours spécifiques
- Suivi de progression individuelle et collective

#### Workflow
1. Owner crée le groupe et sélectionne un livre
2. Membres rejoignent via lien
3. Chaque membre "claim" des cours
4. Progression synchronisée en temps réel
5. Notifications et rappels

### 5. Seder Yomi (Programme Quotidien Personnalisé)

#### Configuration
- Sélection d'un livre
- Définition de la durée (jours)
- Jours de la semaine actifs
- Calcul automatique du planning

#### Suivi
- Dashboard avec progression
- Cours du jour
- Historique et statistiques
- Rappels optionnels

### 6. Azkara (Calendrier de Commémoration)

#### Calcul de Dates
- **Support grégorien et hébraïque**
- Périodes: 7 jours, 30 jours, 11 mois, Yahrzeit annuel
- Adaptation selon tradition (Sefarade/Ashkenaze)
- Gestion 13ème mois hébraïque (Adar I/II)

#### Sauvegarde
- Azkarot sauvegardées
- Recherche et filtrage
- Notifications de rappel

### 7. Heshbon - Suivi de Temps ⏱️ (NOUVEAU)

#### Opt-in
- **Activé via préférences utilisateur**
- Complètement invisible si désactivé
- Toggle dans Profil → Préférences

#### Tracking Automatique
- **Torah**: Démarre automatiquement à la lecture d'un cours audio/vidéo
- Arrêt automatique à la pause/fin
- Lien avec le lesson_id

#### Tracking Manuel (FAB)
- **Floating Action Button** en bas à droite
- Menu pop-up avec activités:
  - 🛐 **Tefila** (Kodesh)
  - 💼 **Travail** (Life)
  - 🍽️ **Repas** (Life)
  - 🎮 **Loisirs** (Rest)
  - 😴 **Dodo** (Rest)
- Une seule activité active à la fois

#### Visualisation "Ma Journée"
- **3 anneaux concentrils** (style fitness rings)
  - Anneau 1: Kodesh (Torah/Tefila) - Bleu
  - Anneau 2: Life (Travail/Repas) - Vert
  - Anneau 3: Rest (Loisirs/Dodo) - Indigo
- Animations fluides (Framer Motion)
- **Timeline détaillée** des activités du jour
- Navigation entre dates
- Rafraîchissement auto toutes les 30s

#### Base de Données
- Table `time_tracking_sessions`
- Fonctions: `get_active_session`, `stop_active_sessions`, `get_daily_time_summary`, `get_daily_timeline`
- RLS stricte

### 8. KLCJ (Kollel Integration)

#### Fonctionnalités
- Affichage des cours du Kollel
- Horaires et enseignants
- Liens vers Zoom/salles
- Intégration au calendrier

### 9. Système d'Annonces & Bannières

#### Annonces
- Pop-up au chargement
- Affichage une fois par utilisateur
- Gestion admin
- Support markdown

#### Bannières
- Position configurable (top/bottom)
- Liens personnalisés
- Activation/désactivation

### 10. Offline & PWA

#### Capacités Offline
- Téléchargement de cours (audio/PDF)
- Stockage local avec IndexedDB
- Synchronisation au retour en ligne

#### Mobile (Capacitor)
- Build iOS et Android
- Splash screen
- Status bar natif
- Partage natif

### 11. Multilingue (i18n)

#### Langues
- **Français** (par défaut)
- **Hébreu** (עברית)
- Direction RTL automatique pour l'hébreu

#### Traductions
- Contenu DB: `name_he`, `description_he`, `summary_he`
- UI complète traduite
- Hook `useTranslation` pour composants
- Sélecteur de langue dans header

### 12. SEO & Performance

#### SEO
- Sitemap.xml dynamique
- Meta tags optimisés
- Structured data (JSON-LD)
- Prerendering pour crawlers (Edge Function)

#### Performance
- Lazy loading composants
- Code splitting
- Image optimization (AVIF)
- Cache intelligent (React Query)

---

## Edge Functions Supabase

### ai-search
- Génère embeddings pour recherche sémantique
- Utilise Supabase AI (`gte-small`)
- Appelle `search_lessons_hybrid()`

### ai-search-free
- Version gratuite (sans AI)
- Full-Text Search uniquement

### generate-embeddings
- Génère embeddings en batch pour tous les cours
- Mode admin uniquement

### prerender
- SSR pour SEO (crawlers)
- Retourne HTML statique

### robots-txt
- Génère robots.txt dynamique

### sitemap-xml
- Génère sitemap.xml avec tous les cours/livres

---

## Hooks Principaux

### Data Fetching
- `useBooks()` - Liste des livres
- `useLessons()` - Liste des cours
- `useLessonById()` - Cours spécifique
- `useAuthors()` - Liste des auteurs
- `useThemes()` - Thématiques

### User State
- `useAuth()` - Contexte d'authentification
- `useUserProgress()` - Progression utilisateur
- `useUserStats()` - Statistiques
- `useUserActivity()` - Log d'activité
- `useUserPreferences()` - Préférences

### Search
- `useAISearch()` - Recherche hybride
- `useVectorSearch()` - Recherche vectorielle pure
- `useBookSearch()` - Recherche de livres

### Study Groups
- `useStudyGroup()` - Groupe spécifique
- `useUserStudyGroups()` - Groupes de l'utilisateur
- `useCreateStudyGroup()` - Création
- `useJoinStudyGroup()` - Rejoindre

### Time Tracking
- **`useTimeTracker()`** - Gestion complète Heshbon
  - `isEnabled` - Statut opt-in
  - `activeSession` - Session en cours
  - `startSession()` - Démarrer activité
  - `stopSession()` - Arrêter
  - `getDailySummary()` - Résumé du jour
  - `getDailyTimeline()` - Timeline détaillée
  - `toggleEnabled()` - Activer/désactiver

### Other
- `useAudioPlayer()` - Lecteur audio
- `useOfflineLesson()` - Gestion offline
- `useSederYomi()` - Seder Yomi
- `useHazara()` - Révisions
- `useAzkaraReminders()` - Azkarot

---

## Structure du Projet

```
/src
├── /components          # Composants React
│   ├── /admin          # Admin UI
│   ├── /auth           # Login, Register, ProtectedRoute
│   ├── /home           # Portal, Search, QuickAccess
│   ├── /lesson         # LessonCard, AudioPlayer, PDFViewer
│   ├── /studyGroup     # Groupes d'étude
│   ├── /user           # UserProfile, Dashboard, Preferences
│   ├── /timeTracker    # 🆕 Heshbon (FAB, Rings, Timeline)
│   ├── /azkara         # Azkara forms et résultats
│   ├── /achievements   # Gamification
│   ├── /sederYomi      # Seder Yomi
│   ├── /hazara         # Révisions
│   ├── /common         # Composants réutilisables
│   └── /layout         # Header, Footer
├── /pages               # Pages principales
│   ├── Portal.jsx
│   ├── LessonPage.jsx
│   ├── Admin.jsx
│   ├── UserProfile.jsx
│   ├── MaJournee.jsx   # 🆕 Page Heshbon
│   └── ...
├── /hooks               # Custom hooks
│   ├── /api            # Data fetching hooks
│   ├── useTimeTracker.js  # 🆕 Hook Heshbon
│   └── ...
├── /lib
│   ├── /auth           # AuthContext, types
│   ├── /supabase       # Client Supabase
│   ├── /i18n           # Traductions FR/HE
│   ├── /api            # API clients (Sefaria, etc.)
│   └── /services       # Services métier
├── /stores              # Zustand stores
│   └── audioStore.js
├── /utils               # Utilitaires
├── /data                # Data statique
└── App.jsx              # Router principal

/supabase
├── /migrations          # Migrations SQL (150+)
└── /functions           # Edge Functions
    ├── ai-search
    ├── generate-embeddings
    ├── prerender
    └── ...

/android                 # Build Capacitor Android
/public                  # Assets statiques
```

---

## Workflow Utilisateur Typique

### 1. Découverte
- Arrive sur **Portal** (accueil)
- Voit les **thématiques**, **derniers cours**, **stats publiques**
- Utilise la **recherche hybride** (texte ou question)
- Navigue vers un livre ou un cours

### 2. Écoute/Étude
- Ouvre un **cours** (LessonPage)
- **Audio démarre** → Tracking Heshbon automatique (si activé)
- Lit le résumé/texte
- Voit les PDF
- Marque comme **complété**
- Gagne des **points** et débloque des **achievements**

### 3. Progression
- Va sur **Profil** (`/profile`)
- Voit son **dashboard** avec:
  - Cours en cours
  - Groupes d'étude
  - Statistiques
  - Achievements
- Active le **suivi de temps** (Heshbon) dans Préférences

### 4. Collaboration
- Crée un **groupe d'étude** pour un livre
- Partage le lien
- Les membres rejoignent et "claim" des cours
- Tout le monde suit la progression collective

### 5. Routine Quotidienne
- Configure un **Seder Yomi** personnalisé
- Reçoit les cours du jour
- Utilise **Heshbon** pour visualiser son équilibre quotidien
  - FAB pour tracker manuellement (Tefila, Travail, Repas, etc.)
  - Timeline pour voir sa journée
  - Rings pour l'équilibre Kodesh/Life/Rest

### 6. Commémorations
- Utilise **Azkara** pour calculer dates de yahrzeit
- Sauvegarde les azkarot importantes
- Reçoit des rappels

---

## Configuration Environnement

### Variables `.env`
```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
VITE_CAPACITOR_APP_ID=com.torademy.app
```

### Supabase
- Projet Supabase avec RLS activé
- Auth providers: Email/Password
- Storage buckets: `media` (public)
- Extensions: `vector`, `pg_trgm`, `unaccent`

### Build & Deploy
```bash
npm run build              # Build web
npm run build:mobile       # Build + Capacitor sync
npm run android            # Ouvre Android Studio
npm run ios                # Ouvre Xcode
```

---

## Sécurité & RLS

### Principes
- **Row Level Security** sur TOUTES les tables
- Policies basées sur `auth.uid()`
- Vérification ownership/membership
- Pas de policies `USING (true)`

### Exemples
```sql
-- Users can view own data
CREATE POLICY "Users can view own time tracking sessions"
  ON time_tracking_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Team members can view team data
CREATE POLICY "Team members can view team data"
  ON team_data FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM team_members
      WHERE team_members.team_id = team_data.team_id
      AND team_members.user_id = auth.uid()
    )
  );
```

---

## Roadmap & Améliorations Futures

### Court Terme
- [ ] Notifications push (PWA + mobile)
- [ ] Mode hors ligne complet
- [ ] Export données personnelles (RGPD)
- [ ] Améliorations UI/UX mobile

### Moyen Terme
- [ ] Intégration calendrier (Google Calendar, iCal)
- [ ] Système de notes personnelles sur cours
- [ ] Partage social (Twitter, WhatsApp)
- [ ] Quiz et évaluations

### Long Terme
- [ ] Live streaming cours
- [ ] Plateforme enseignants (upload cours)
- [ ] Marketplace cours premium
- [ ] API publique

---

## Support & Contact

- **Site**: https://torademy.com
- **Email**: contact@torademy.com
- **Documentation**: Ce fichier

---

## Licence & Crédits

© 2025 Torademy - Tous droits réservés

**Technologies utilisées**:
- React, Vite, Tailwind
- Supabase (PostgreSQL, Auth, Storage)
- Capacitor (Ionic)
- WaveSurfer.js, PDF.js
- Hebcal (calendrier hébraïque)

---

## Notes de Développement

### Migrations DB
- **150+ migrations** dans `/supabase/migrations`
- Toujours préfixer avec timestamp
- Tester RLS en local avant deploy
- Documenter en français dans les commentaires

### Conventions Code
- **Composants**: PascalCase (ex: `LessonCard.jsx`)
- **Hooks**: camelCase avec `use` (ex: `useTimeTracker.js`)
- **Fonctions DB**: snake_case (ex: `get_daily_time_summary`)
- **Traductions**: Clés en camelCase

### Performance
- Lazy load pages avec `React.lazy()`
- Utiliser React Query pour cache
- Limiter re-renders avec `memo` si nécessaire
- Optimiser images (AVIF > WebP > JPG)

### Debug
- Logs serveur: Supabase Dashboard → Logs
- Logs client: Console navigateur
- Error boundary capture erreurs React
- Error reports stockés en DB

---

**Dernière mise à jour**: Mars 2026 (ajout Heshbon Time Tracking)
