# Guide Gamification - Torademy

## 🎮 Système de Badges & Niveaux

Un système complet de gamification a été ajouté à Torademy pour motiver et récompenser les utilisateurs.

---

## 📊 Ce qui a été ajouté

### 1. Base de Données

**Nouvelles tables créées** :
- `achievements` : Catalogue de tous les badges disponibles
- `user_achievements` : Badges débloqués par les utilisateurs (existe déjà, réutilisée)
- `user_stats` : Statistiques de progression des utilisateurs

**Statistiques trackées** :
- Cours complétés (total)
- Série actuelle (jours consécutifs)
- Meilleure série
- Points totaux
- Niveau (calculé automatiquement)
- Livres terminés
- Groupes d'étude rejoints

**Migration automatique de l'historique** :
- ✅ Tous les cours déjà complétés sont comptabilisés
- ✅ Les séries historiques sont calculées
- ✅ Les badges sont débloqués rétroactivement
- ✅ Le niveau est calculé selon les points accumulés

### 2. Système de Badges 🎖️

**17 badges implémentés** répartis en 4 catégories :

#### 🎓 Étude
- **Premiers Pas** : 1er cours (10 pts)
- **Étudiant Dévoué** : 10 cours (50 pts)
- **Guerrier de l'Étude** : 50 cours (200 pts)
- **Maître de l'Étude** : 100 cours (500 pts)
- **Légende Torah** : 500 cours (2000 pts)

#### 🔥 Séries
- **Momentum** : 3 jours d'affilée (30 pts)
- **Semaine Parfaite** : 7 jours (100 pts)
- **Mois Complet** : 30 jours (300 pts)
- **Détermination Absolue** : 100 jours (1000 pts)

#### 📖 Jalons
- **Premier Livre** : 1er livre terminé (100 pts)
- **Bibliothèque Personnelle** : 5 livres (500 pts)
- **Érudit** : 10 livres (1000 pts)
- **Niveau 5, 10, 20** : Atteindre ces niveaux

#### 👥 Social
- **Esprit d'Équipe** : Rejoindre 1er groupe (50 pts)
- **Contributeur Actif** : 10 cours en groupe (100 pts)

### 3. Système de Niveaux

**Formule de calcul** : `Niveau = √(Points / 100) + 1`

**Exemples** :
- Niveau 1 : 0-99 points
- Niveau 2 : 100-399 points
- Niveau 3 : 400-899 points
- Niveau 5 : 1600-2499 points
- Niveau 10 : 8100-10899 points

### 4. Composants Créés

**Hooks** :
- `useUserStats(userId)` : Récupère les statistiques d'un utilisateur
- `useUserAchievements(userId)` : Liste des badges débloqués
- `useAllAchievements()` : Catalogue complet des badges
- `useLeaderboard(limit)` : Classement des meilleurs joueurs
- `useCheckAchievements()` : Vérifie et débloque les badges

**Composants** :
- `AchievementCard` : Carte individuelle d'un badges
- `AchievementsList` : Liste complète avec filtres
- `UserStatsWidget` : Widget de statistiques utilisateur
- `ConfettiCelebration` : Animation de célébration (déjà existante)

### 5. Intégrations

✅ **Dashboard utilisateur** (`UnifiedDashboard`)
- Nouvel onglet "Badges" avec badge
- Affichage des statistiques (niveau, points, séries)
- Top 6 badges récents
- Progression vers le prochain niveau

✅ **Page de profil** (`UserProfile`)
- Widget de statistiques complet
- Liste complète des badges avec filtres
- Progression en temps réel

---

## 🔧 Comment ça marche

### Automatisation Complète

**Quand un utilisateur complète un cours** :
1. Trigger SQL `update_user_stats_on_lesson_complete()` s'exécute
2. Les statistiques sont mises à jour :
   - `total_lessons_completed` +1
   - `total_points` +10
   - `level` recalculé
   - Série (streak) mise à jour selon la date
3. Trigger `check_and_unlock_achievements()` vérifie tous les badges
4. Si conditions remplies → Badges débloqué automatiquement
5. Points du badges ajoutés au total

**Tout se passe côté serveur automatiquement !**

### Séries (Streaks)

**Règles** :
- Si étude aujourd'hui = même jour → série inchangée
- Si étude aujourd'hui = hier +1 jour → série +1
- Si étude aujourd'hui > hier +1 jour → série reset à 1

**Meilleure série** : Enregistre automatiquement le record

---

## 🎨 Interface Utilisateur

### Dashboard (Onglet Badges)

**Affichage** :
- Carte niveau avec progression visuelle
- 4 statistiques clés (cours, série, record, livres)
- Top 6 badges récents avec dates
- Bouton "Voir tous mes badges" → vers profil

**Design** :
- Dégradés colorés (purple/pink pour niveau)
- Icônes emoji expressives
- Badges de catégories
- Barres de progression animées

### Page Profil (Section Badges)

**Filtres disponibles** :
- Tous
- Débloqués uniquement
- Verrouillés uniquement
- Par catégorie (étude, séries, jalons, social)

**Carte de badges** :
- **Débloqué** : Fond doré, bordure jaune, badge "✓ DÉBLOQUÉ"
- **Verrouillé** : Grisé avec barre de progression si en cours
- Affichage des points gagnés
- Date de déverrouillage

---

## 📈 Utilisation

### Pour les Utilisateurs

**Gagner des points** :
- Complétez des cours (+10 pts/cours)
- Débloquez des badges (+10 à 2000 pts selon le badges)
- Maintenez une série d'étude quotidienne

**Débloquer des badges** :
- Étudiez régulièrement pour les badges "Étude"
- Maintenez une série pour les badges "Séries"
- Terminez des livres pour les badges "Jalons"
- Rejoignez des groupes pour les badges "Social"

**Monter de niveau** :
- Niveau augmente automatiquement avec les points
- Chaque niveau nécessite ~100 points de plus que le précédent

### Pour les Admins

**Ajouter des badges** (dans la base de données) :
```sql
INSERT INTO achievements (key, name, description, icon, category, requirement_value, points)
VALUES ('new_key', 'Nom', 'Description', '🎯', 'study', 25, 150);
```

**Catégories disponibles** :
- `study` : Basé sur `total_lessons_completed`
- `streak` : Basé sur `current_streak_days`
- `milestone` : Basé sur niveaux, livres, etc.
- `social` : Basé sur groupes, etc.

---

## 🔮 Améliorations Futures Possibles

**Suggestions** :
- 🏆 Leaderboard public (déjà hooké, juste à afficher)
- 🎁 Récompenses spéciales pour certains niveaux
- 🌟 Badges secrets à découvrir
- 👥 Comparaison avec amis
- 📊 Graphiques de progression
- 🔔 Notifications de nouveaux badges
- 💬 Partage de badges sur réseaux sociaux
- 🎯 Défis quotidiens/hebdomadaires
- 🏅 Badges visuels spéciaux
- 🎨 Personnalisation de profil selon niveau

---

## 🐛 Dépannage

**Les badges ne se débloquent pas ?**
1. Vérifier que le trigger `trigger_update_stats_on_lesson` est actif
2. Vérifier que `user_stats` est créé pour l'utilisateur
3. Appeler manuellement `check_and_unlock_achievements(user_id)`

**Les statistiques ne s'affichent pas ?**
1. Vérifier que les hooks sont bien importés
2. Vérifier les permissions RLS dans Supabase
3. Vérifier que l'utilisateur est authentifié

**Les séries ne fonctionnent pas ?**
1. Vérifier `last_activity_date` dans `user_stats`
2. La date du serveur doit être cohérente
3. Utiliser `CURRENT_DATE` pour la comparaison

---

## 📝 Notes Techniques

**Triggers SQL** :
- `trigger_update_stats_on_lesson` : Après INSERT dans `user_lesson_progress`
- `trigger_check_achievements_on_stats_update` : Après UPDATE dans `user_stats`

**Fonctions SQL** :
- `calculate_level(points)` : Calcul automatique du niveau
- `update_user_stats_on_lesson_complete()` : Met à jour toutes les stats
- `check_and_unlock_achievements(user_id)` : Vérifie et débloque

**Performance** :
- Index sur `user_id`, `level`, `total_points`
- Cache des requêtes via React Query
- Mise à jour uniquement sur changement

---

**Système créé le** : 17 novembre 2025
**État actuel** : ✅ Fonctionnel, automatique, intégré au dashboard
**Build** : ✅ Réussi sans erreurs
