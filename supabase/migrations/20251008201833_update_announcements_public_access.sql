/*
  # Permettre l'accès public aux annonces actives

  1. Modifications
    - Ajouter une politique pour permettre aux utilisateurs non authentifiés de voir les annonces actives
    - Mettre à jour la politique existante pour les utilisateurs authentifiés

  2. Sécurité
    - Les annonces restent protégées pour la création/modification (admin seulement)
    - Seules les annonces actives et dans la période valide sont visibles publiquement
*/

-- Supprimer l'ancienne politique pour les utilisateurs authentifiés
DROP POLICY IF EXISTS "Users can view active announcements" ON admin_announcements;

-- Créer une nouvelle politique pour tous les utilisateurs (authentifiés ou non)
CREATE POLICY "Anyone can view active announcements"
  ON admin_announcements
  FOR SELECT
  USING (
    is_active = true 
    AND start_date <= now() 
    AND end_date >= now()
  );
