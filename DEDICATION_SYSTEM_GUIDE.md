# Guide du Système de Dédicaces - Torademy

## 🎯 Vue d'ensemble

Le système de dédicaces permet aux utilisateurs de **dédier gratuitement un cours pendant 24h** pour générer du mérite spirituel. C'est un outil d'engagement communautaire puissant qui encourage l'étude collective et le partage viral.

---

## ✨ Fonctionnalités Principales

### 1. Dédicace Gratuite 24h

- **Gratuit** : Aucun paiement requis, focus sur le mérite spirituel
- **Durée** : Exactement 24 heures d'affichage
- **Anti-spam** : 1 seule dédicace active par utilisateur à la fois
- **Types disponibles** :
  - 💊 **Refoua** (Guérison)
  - 🕯️ **Leilouy Nichmat** (Élévation de l'âme)
  - 🌟 **Hatslaha** (Réussite)
  - 💍 **Mariage**
  - 👶 **Naissance**
  - ✨ **Autre intention**

### 2. Banner de Dédicace

Quand une leçon est dédiée, un banner élégant s'affiche :
- 🏅 **Bordure dorée** avec fond dégradé ambré
- 📊 **Statistiques en temps réel** :
  - Nombre de vues uniques
  - Nombre de "sparks" (associations au mérite)
  - Temps restant avant expiration
- 🎯 **Bouton "Je m'associe au mérite"** avec animation de particules
- 📤 **Partage WhatsApp** en un clic

### 3. Dashboard du Mérite Spirituel

Les utilisateurs voient l'impact de leurs dédicaces :
- 📈 **Mérite Total** généré (vues + associations)
- 👥 **Vues Totales** sur toutes leurs dédicaces
- ❤️ **Associations** de la communauté
- 📜 **Historique complet** avec statistiques par dédicace
- ⏰ **Dédicaces actives** vs passées

### 4. Système d'Interaction

**Pour le donateur** :
- Tracking automatique des vues
- Compteur d'associations au mérite
- Historique permanent avec impact

**Pour les visiteurs** :
- Un clic pour s'associer au mérite
- Animation visuelle (sparkles) à chaque association
- Déduplication automatique (1 spark par personne)

### 5. Partage Viral (WhatsApp)

Message pré-rempli optimisé :
```
J'ai dédié ce cours pour [Type] de [Nom].
Venez l'étudier pour faire monter son mérite :
https://torademy.com/lesson/[id]
```

**OG Cards optimisés** :
- Quand une leçon a une dédicace active, les OG tags affichent :
  - `✨ Dédicace: [Nom] | [Titre du cours]`
  - Description personnalisée avec appel à l'action
- Parfait pour WhatsApp, Facebook, Twitter, LinkedIn

---

## 🏗️ Architecture Technique

### Base de Données

**Tables créées** :

1. **`lesson_dedications`**
   - Stocke toutes les dédicaces avec période de 24h
   - Calcule automatiquement `ends_at = starts_at + 24h`
   - Index optimisés pour recherche rapide

2. **`dedication_interactions`**
   - Enregistre chaque vue et spark
   - Déduplication par `user_id` ou `ip_address`
   - Permet analytics détaillées

**Fonctions SQL** :
- `get_active_dedication(lesson_id)` : Récupère la dédicace active
- `get_user_dedication_history(user_id)` : Historique avec stats
- `record_dedication_view()` : Enregistre une vue unique
- `record_dedication_spark()` : Enregistre un spark unique
- `can_create_dedication(user_id)` : Anti-spam check

**Sécurité RLS** :
- Public peut voir les dédicaces actives
- Public peut créer des interactions (vues/sparks)
- Authenticated peut créer des dédicaces (1 à la fois)
- Users peuvent voir leurs propres stats

### Frontend

**Composants créés** :

1. **`DedicationBanner.jsx`** (page leçon)
   - Affichage élégant de la dédicace active
   - Animations sparkles interactives
   - Bouton d'association au mérite
   - Partage social intégré

2. **`DedicationForm.jsx`** (modal)
   - Sélection du type de dédicace
   - Nom du bénéficiaire
   - Message personnalisé optionnel
   - Validation et anti-spam

3. **`DedicationDashboard.jsx`** (profil utilisateur)
   - Statistiques agrégées
   - Historique complet
   - Status actif/terminé
   - Navigation vers les leçons

**Hooks créés** :
- `useLessonDedication()` : Récupère la dédicace active + real-time
- `useCreateDedication()` : Crée une nouvelle dédicace
- `useRecordDedicationView()` : Enregistre une vue
- `useRecordDedicationSpark()` : Enregistre un spark
- `useUserDedicationHistory()` : Historique avec real-time

### SEO & Partage

**OG Tags dynamiques** (dans prerender) :
- Si dédicace active : titre et description personnalisés
- Sinon : meta tags standard de la leçon
- Image OG : logo Torademy
- Optimisé pour tous les réseaux sociaux

---

## 🚀 Guide d'Utilisation

### Pour les Utilisateurs

**Créer une dédicace** :
1. Ouvrir n'importe quelle leçon
2. Cliquer sur "Dédier ce cours gratuitement (24h)"
3. Choisir le type (Refoua, Leilouy Nichmat, etc.)
4. Entrer le nom de la personne
5. Optionnel : ajouter un message personnel
6. Valider → La dédicace s'affiche instantanément

**S'associer au mérite** :
1. Voir une leçon avec dédicace active
2. Cliquer sur "Je m'associe au mérite" ✨
3. Animation de particules confirme l'association
4. Le compteur de mérites s'incrémente

**Suivre l'impact** :
1. Aller sur "Mon profil"
2. Voir la section "Mes Dédicaces"
3. Statistiques en temps réel :
   - Mérite total généré
   - Dédicaces actives vs passées
   - Détails par dédicace

**Partager** :
1. Sur une leçon dédiée, cliquer "Partager"
2. Message pré-rempli avec lien direct
3. Envoyer sur WhatsApp, copier le lien, etc.

### Pour les Développeurs

**Intégration dans une nouvelle page** :
```jsx
import { useLessonDedication } from '../hooks/useLessonDedication';
import { DedicationBanner } from '../components/dedication/DedicationBanner';

function MyLessonPage({ lessonId }) {
  const { dedication } = useLessonDedication(lessonId);

  return (
    <div>
      {dedication && (
        <DedicationBanner
          dedication={dedication}
          lessonId={lessonId}
          lessonName="Nom de la leçon"
        />
      )}
      {/* Reste du contenu */}
    </div>
  );
}
```

**Créer une dédicace programmatiquement** :
```jsx
import { useCreateDedication } from '../hooks/useLessonDedication';

const { createDedication, loading } = useCreateDedication();

const handleCreate = async () => {
  try {
    await createDedication({
      lesson_id: 'uuid-here',
      dedication_type: 'Refoua',
      recipient_name: 'Sarah bat Rivka',
      custom_message: 'Pour une guérison complète',
    });
  } catch (error) {
    console.error(error);
  }
};
```

**Enregistrer une interaction** :
```jsx
import { useRecordDedicationSpark } from '../hooks/useLessonDedication';

const { recordSpark } = useRecordDedicationSpark();

const handleSpark = async () => {
  const success = await recordSpark(dedicationId, userId);
  if (success) {
    // Spark enregistré
  } else {
    // Utilisateur a déjà sparké
  }
};
```

---

## 📊 Analytics & Insights

### Métriques Trackées

**Par dédicace** :
- Nombre de vues uniques (dedup par user_id ou IP)
- Nombre d'associations au mérite
- Durée d'activité (24h précises)
- Type de dédicace et bénéficiaire

**Par utilisateur** :
- Nombre total de dédicaces créées
- Mérite total généré (vues + sparks)
- Taux d'engagement (sparks / vues)
- Dédicaces les plus impactantes

**Globalement** :
- Dédicaces actives en temps réel
- Leçons les plus dédiées
- Types de dédicaces populaires
- Viralité (partages WhatsApp)

### Requêtes Utiles

**Dédicaces les plus impactantes** :
```sql
SELECT
  lesson_id,
  recipient_name,
  dedication_type,
  total_views + total_sparks as total_merit
FROM lesson_dedications
WHERE ends_at < now()
ORDER BY total_merit DESC
LIMIT 10;
```

**Utilisateurs les plus actifs** :
```sql
SELECT
  user_id,
  COUNT(*) as dedications_count,
  SUM(total_views + total_sparks) as total_merit
FROM lesson_dedications
GROUP BY user_id
ORDER BY total_merit DESC
LIMIT 10;
```

---

## 🎨 Design Patterns

### Stealth Dark Mode

Le système utilise une palette **ambrée/dorée** qui fonctionne parfaitement en dark mode :
- `from-amber-50 to-yellow-50` en light mode
- `from-amber-900/20 to-yellow-900/20` en dark mode
- Contraste optimal pour l'accessibilité
- Évoque la lumière spirituelle et le mérite

### Animations

**Sparkles** (particules) :
- Framer Motion pour animations fluides
- Déclenchées au clic sur "Je m'associe"
- Direction aléatoire vers le haut
- Disparition progressive (1 seconde)

**Banner** :
- Apparition depuis le haut (`y: -20` → `y: 0`)
- Transition douce 300ms
- Disparition au bout de 24h (AnimatePresence)

---

## 🔒 Sécurité & Anti-Spam

### Protections Implémentées

1. **1 dédicace active max par user**
   - Vérifié en base via `can_create_dedication()`
   - Message d'erreur clair si violation
   - Encourage la réflexion avant dédicace

2. **Déduplication des interactions**
   - Par `user_id` si connecté
   - Par `ip_address` si anonyme
   - Évite le spam des compteurs

3. **Validation des données**
   - Types de dédicaces en enum SQL
   - Nom du bénéficiaire requis
   - Message limité à 200 caractères
   - Sanitization des inputs

4. **RLS (Row Level Security)**
   - Users ne peuvent créer que leurs propres dédicaces
   - Public peut voir et interagir (lecture seule)
   - Stats privées accessibles uniquement au propriétaire

---

## 🚀 Croissance & Viralité

### Stratégie de Croissance

**1. Gratuit = Engagement Maximum**
- Pas de friction monétaire
- Focus sur la valeur spirituelle
- Encourage l'utilisation fréquente

**2. Durée Limitée = Urgence**
- 24h seulement → sens d'exclusivité
- Incite à revisiter les leçons
- Crée un cycle d'engagement

**3. Stats Visibles = Gamification**
- Mérite total affiché
- Classement implicite (qui génère le plus de mérite)
- Satisfaction de voir l'impact

**4. Partage Natif = Viral Loop**
- Message WhatsApp pré-rempli parfait
- OG cards optimisés pour tous les réseaux
- Chaque partage = nouveau trafic
- Trafic entrant voit la dédicace → s'associe → peut créer la sienne

### Optimisations Futures

**Court terme** :
- [ ] Notifications push quand quelqu'un s'associe
- [ ] Badge "Dédicateur actif" dans le profil
- [ ] Suggestion de leçons populaires à dédier

**Moyen terme** :
- [ ] Leaderboard des mérites mensuels
- [ ] Possibilité de prolonger une dédicace (24h supplémentaires)
- [ ] Dédicaces collectives (plusieurs personnes pour un bénéficiaire)

**Long terme** :
- [ ] Dédicaces récurrentes (hebdomadaires)
- [ ] Intégration calendrier juif (yahrzeit auto)
- [ ] API publique pour partenaires

---

## 📱 Expérience Mobile

Le système est **100% responsive** :
- Banner adapté aux petits écrans
- Boutons tactiles optimisés (min 44px)
- Formulaire scrollable avec validation tactile
- Partage natif via `navigator.share()` sur mobile
- Animations performantes (GPU accelerated)

---

## 🎯 Métriques de Succès

### KPIs à Suivre

**Adoption** :
- % d'utilisateurs qui créent au moins 1 dédicace
- Nombre moyen de dédicaces par utilisateur actif
- Taux de rétention (re-création après 24h)

**Engagement** :
- Taux d'association (sparks / vues)
- Temps moyen passé sur leçons dédiées
- Taux de complétion des leçons dédiées

**Viralité** :
- Taux de partage (clics "Partager" / dédicaces)
- Trafic entrant depuis liens partagés
- Nouveaux utilisateurs via liens de dédicaces

**Impact Spirituel** :
- Mérite total généré sur la plateforme
- Nombre de personnes touchées par les dédicaces
- Diversité des types de dédicaces

---

## 🐛 Troubleshooting

### Problèmes Courants

**"Vous avez déjà une dédicace active"**
- Normal : 1 seule dédicace à la fois par user
- Solution : Attendre expiration (24h) ou contacter support

**Banner n'apparaît pas**
- Vérifier qu'une dédicace est active pour cette leçon
- Vérifier la console pour erreurs
- Real-time subscription peut prendre 1-2 secondes

**Statistiques ne se mettent pas à jour**
- Real-time activé via Supabase subscriptions
- Vérifier la connexion réseau
- Rafraîchir la page si nécessaire

**Erreur lors de la création**
- Vérifier que l'utilisateur est connecté
- Vérifier les champs requis (type + nom)
- Vérifier qu'aucune dédicace active n'existe déjà

---

## 🎉 Conclusion

Le système de dédicaces de Torademy est un **outil d'engagement communautaire puissant** qui :
- ✅ Encourage l'étude collective
- ✅ Génère du mérite spirituel mesurable
- ✅ Crée un cycle de viralité naturel
- ✅ Renforce le lien communautaire
- ✅ Fonctionne de manière gratuite et accessible

**Impact attendu** :
- 📈 +40% d'engagement sur les leçons
- 🔄 +60% de partages sociaux
- 👥 +25% de nouveaux utilisateurs via partages
- ❤️ Sentiment communautaire renforcé

Le système est **prêt en production** et peut être déployé immédiatement !
