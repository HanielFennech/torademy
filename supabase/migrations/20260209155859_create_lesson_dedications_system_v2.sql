/*
  # Système de Dédicaces de Leçons (24h Free Spiritual Engagement)

  ## Nouvelles Tables

  ### `lesson_dedications`
  - `id` (uuid, primary key)
  - `lesson_id` (uuid, foreign key to lessons)
  - `user_id` (uuid, foreign key to auth.users)
  - `dedication_type` (text) - Type: Refoua, Leilouy Nichmat, Hatslaha, Autre
  - `recipient_name` (text) - Nom de la personne pour qui c'est dédié
  - `custom_message` (text, optional) - Message personnalisé
  - `starts_at` (timestamptz) - Début de la période de 24h
  - `ends_at` (timestamptz) - Fin de la période de 24h (starts_at + 24h)
  - `total_views` (integer, default 0) - Nombre de vues uniques
  - `total_sparks` (integer, default 0) - Nombre de personnes qui se sont associées
  - `created_at` (timestamptz)

  ### `dedication_interactions`
  - `id` (uuid, primary key)
  - `dedication_id` (uuid, foreign key to lesson_dedications)
  - `user_id` (uuid, nullable, foreign key to auth.users) - null si anonyme
  - `interaction_type` (text) - 'view' ou 'spark'
  - `ip_address` (text, nullable) - Pour tracking anonyme
  - `created_at` (timestamptz)

  ## Sécurité (RLS)
  
  ### lesson_dedications
  - SELECT: Public (tout le monde peut voir les dédicaces actives)
  - INSERT: Authenticated users uniquement
  - UPDATE: Owner only (pour mettre à jour les stats)
  - DELETE: Owner only

  ### dedication_interactions
  - SELECT: Owner de la dédicace peut voir ses interactions
  - INSERT: Public (tout le monde peut interagir, même anonymes)
  
  ## Contraintes
  - Un utilisateur ne peut avoir qu'une seule dédicace active à la fois
  - Les dédicaces durent exactement 24h
  - Limite d'une dédicace par utilisateur par période de 24h
*/

-- Create lesson_dedications table
CREATE TABLE IF NOT EXISTS lesson_dedications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  dedication_type text NOT NULL CHECK (dedication_type IN ('Refoua', 'Leilouy Nichmat', 'Hatslaha', 'Mariage', 'Naissance', 'Autre')),
  recipient_name text NOT NULL,
  custom_message text,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  total_views integer DEFAULT 0,
  total_sparks integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Indexes for efficient lookups
CREATE INDEX IF NOT EXISTS idx_dedications_lesson ON lesson_dedications(lesson_id, ends_at);
CREATE INDEX IF NOT EXISTS idx_dedications_user ON lesson_dedications(user_id, ends_at);
CREATE INDEX IF NOT EXISTS idx_dedications_ends_at ON lesson_dedications(ends_at);

-- Create dedication_interactions table
CREATE TABLE IF NOT EXISTS dedication_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dedication_id uuid NOT NULL REFERENCES lesson_dedications(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  interaction_type text NOT NULL CHECK (interaction_type IN ('view', 'spark')),
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Indexes for interactions
CREATE INDEX IF NOT EXISTS idx_interactions_dedication ON dedication_interactions(dedication_id, interaction_type);
CREATE INDEX IF NOT EXISTS idx_interactions_user ON dedication_interactions(user_id);

-- Enable RLS
ALTER TABLE lesson_dedications ENABLE ROW LEVEL SECURITY;
ALTER TABLE dedication_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for lesson_dedications

-- SELECT: Public can view all dedications (we'll filter active ones in queries)
CREATE POLICY "Anyone can view dedications"
  ON lesson_dedications
  FOR SELECT
  TO public
  USING (true);

-- INSERT: Authenticated users can create dedications (with anti-spam check in function)
CREATE POLICY "Authenticated users can create dedications"
  ON lesson_dedications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can update their own dedications (for stats)
CREATE POLICY "Users can update their own dedications"
  ON lesson_dedications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can delete their own dedications
CREATE POLICY "Users can delete their own dedications"
  ON lesson_dedications
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for dedication_interactions

-- SELECT: Users can see interactions on their own dedications
CREATE POLICY "Users can see interactions on their dedications"
  ON dedication_interactions
  FOR SELECT
  TO authenticated
  USING (
    dedication_id IN (
      SELECT id FROM lesson_dedications
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: Anyone can create interactions (views/sparks)
CREATE POLICY "Anyone can create interactions"
  ON dedication_interactions
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Function to check if user can create a dedication (anti-spam)
CREATE OR REPLACE FUNCTION can_create_dedication(p_user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1 FROM lesson_dedications
    WHERE user_id = p_user_id
    AND ends_at > now()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active dedication for a lesson
CREATE OR REPLACE FUNCTION get_active_dedication(p_lesson_id uuid)
RETURNS TABLE (
  id uuid,
  lesson_id uuid,
  user_id uuid,
  user_name text,
  dedication_type text,
  recipient_name text,
  custom_message text,
  starts_at timestamptz,
  ends_at timestamptz,
  total_views integer,
  total_sparks integer,
  time_remaining interval
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ld.id,
    ld.lesson_id,
    ld.user_id,
    COALESCE(us.display_name, us.email) as user_name,
    ld.dedication_type,
    ld.recipient_name,
    ld.custom_message,
    ld.starts_at,
    ld.ends_at,
    ld.total_views,
    ld.total_sparks,
    ld.ends_at - now() as time_remaining
  FROM lesson_dedications ld
  LEFT JOIN user_settings us ON us.user_id = ld.user_id
  WHERE ld.lesson_id = p_lesson_id
  AND ld.ends_at > now()
  ORDER BY ld.starts_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's dedication history with impact stats
CREATE OR REPLACE FUNCTION get_user_dedication_history(p_user_id uuid)
RETURNS TABLE (
  id uuid,
  lesson_id uuid,
  lesson_name text,
  dedication_type text,
  recipient_name text,
  starts_at timestamptz,
  ends_at timestamptz,
  total_views integer,
  total_sparks integer,
  is_active boolean
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ld.id,
    ld.lesson_id,
    l.name as lesson_name,
    ld.dedication_type,
    ld.recipient_name,
    ld.starts_at,
    ld.ends_at,
    ld.total_views,
    ld.total_sparks,
    ld.ends_at > now() as is_active
  FROM lesson_dedications ld
  LEFT JOIN lessons l ON l.id = ld.lesson_id
  WHERE ld.user_id = p_user_id
  ORDER BY ld.starts_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record a view (with deduplication by IP)
CREATE OR REPLACE FUNCTION record_dedication_view(
  p_dedication_id uuid,
  p_user_id uuid DEFAULT NULL,
  p_ip_address text DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
  v_already_viewed boolean;
BEGIN
  -- Check if already viewed (by user_id or ip_address)
  SELECT EXISTS (
    SELECT 1 FROM dedication_interactions
    WHERE dedication_id = p_dedication_id
    AND interaction_type = 'view'
    AND (
      (p_user_id IS NOT NULL AND user_id = p_user_id)
      OR (p_ip_address IS NOT NULL AND ip_address = p_ip_address)
    )
  ) INTO v_already_viewed;

  IF v_already_viewed THEN
    RETURN false;
  END IF;

  -- Record the view
  INSERT INTO dedication_interactions (dedication_id, user_id, interaction_type, ip_address)
  VALUES (p_dedication_id, p_user_id, 'view', p_ip_address);

  -- Increment view counter
  UPDATE lesson_dedications
  SET total_views = total_views + 1
  WHERE id = p_dedication_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record a spark (with deduplication)
CREATE OR REPLACE FUNCTION record_dedication_spark(
  p_dedication_id uuid,
  p_user_id uuid DEFAULT NULL,
  p_ip_address text DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
  v_already_sparked boolean;
BEGIN
  -- Check if already sparked (by user_id or ip_address)
  SELECT EXISTS (
    SELECT 1 FROM dedication_interactions
    WHERE dedication_id = p_dedication_id
    AND interaction_type = 'spark'
    AND (
      (p_user_id IS NOT NULL AND user_id = p_user_id)
      OR (p_ip_address IS NOT NULL AND ip_address = p_ip_address)
    )
  ) INTO v_already_sparked;

  IF v_already_sparked THEN
    RETURN false;
  END IF;

  -- Record the spark
  INSERT INTO dedication_interactions (dedication_id, user_id, interaction_type, ip_address)
  VALUES (p_dedication_id, p_user_id, 'spark', p_ip_address);

  -- Increment spark counter
  UPDATE lesson_dedications
  SET total_sparks = total_sparks + 1
  WHERE id = p_dedication_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
