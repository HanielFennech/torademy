/*
  # Système d'annonces administrateur

  1. Nouvelle table
    - `admin_announcements`
      - `id` (uuid, primary key)
      - `title` (text) - Titre de l'annonce
      - `message` (text) - Message de l'annonce
      - `type` (text) - Type d'annonce (success, info, warning, celebration)
      - `start_date` (timestamptz) - Date de début d'affichage
      - `end_date` (timestamptz) - Date de fin d'affichage
      - `is_active` (boolean) - Actif ou non
      - `created_by` (uuid) - Admin qui a créé l'annonce
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Table de tracking
    - `user_announcement_views`
      - `id` (uuid, primary key)
      - `user_id` (uuid) - Utilisateur
      - `announcement_id` (uuid) - Annonce vue
      - `viewed_at` (timestamptz)
      - Contrainte unique sur (user_id, announcement_id)

  3. Sécurité
    - RLS activé sur les deux tables
    - Seuls les admins peuvent créer/modifier/supprimer des annonces
    - Tous les utilisateurs authentifiés peuvent voir les annonces actives
    - Utilisateurs peuvent marquer leurs annonces comme vues
*/

-- Table des annonces
CREATE TABLE IF NOT EXISTS admin_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('success', 'info', 'warning', 'celebration')),
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz NOT NULL,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table de tracking des vues
CREATE TABLE IF NOT EXISTS user_announcement_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  announcement_id uuid REFERENCES admin_announcements(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now(),
  UNIQUE(user_id, announcement_id)
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_announcements_active_dates 
  ON admin_announcements(is_active, start_date, end_date) 
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_announcement_views_user 
  ON user_announcement_views(user_id, announcement_id);

-- Fonction pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION update_announcement_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_announcement_timestamp
  BEFORE UPDATE ON admin_announcements
  FOR EACH ROW
  EXECUTE FUNCTION update_announcement_timestamp();

-- RLS sur admin_announcements
ALTER TABLE admin_announcements ENABLE ROW LEVEL SECURITY;

-- Les admins peuvent tout faire
CREATE POLICY "Admins can manage announcements"
  ON admin_announcements
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Tous les utilisateurs authentifiés peuvent voir les annonces actives
CREATE POLICY "Users can view active announcements"
  ON admin_announcements
  FOR SELECT
  TO authenticated
  USING (
    is_active = true 
    AND start_date <= now() 
    AND end_date >= now()
  );

-- RLS sur user_announcement_views
ALTER TABLE user_announcement_views ENABLE ROW LEVEL SECURITY;

-- Les utilisateurs peuvent voir leurs propres vues
CREATE POLICY "Users can view own announcement views"
  ON user_announcement_views
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Les utilisateurs peuvent marquer des annonces comme vues
CREATE POLICY "Users can mark announcements as viewed"
  ON user_announcement_views
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Les admins peuvent voir toutes les vues
CREATE POLICY "Admins can view all announcement views"
  ON user_announcement_views
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Fonction pour récupérer les annonces non vues par l'utilisateur
CREATE OR REPLACE FUNCTION get_unviewed_announcements(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  title text,
  message text,
  type text,
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    a.id,
    a.title,
    a.message,
    a.type,
    a.start_date,
    a.end_date,
    a.created_at
  FROM admin_announcements a
  WHERE a.is_active = true
    AND a.start_date <= now()
    AND a.end_date >= now()
    AND NOT EXISTS (
      SELECT 1 FROM user_announcement_views v
      WHERE v.user_id = p_user_id
      AND v.announcement_id = a.id
    )
  ORDER BY a.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
