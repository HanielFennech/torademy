/*
  # Add Hazara (revision) system

  1. New Tables
    - `hazara_schedules`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `lesson_id` (uuid, foreign key to lessons)
      - `initial_completion_date` (timestamp)
      - `revision_1_date` (timestamp) - 2ème fois immédiatement
      - `revision_2_date` (timestamp) - après 1 semaine
      - `revision_3_date` (timestamp) - après 1 mois
      - `revision_4_date` (timestamp) - après 2 mois
      - `revision_5_date` (timestamp) - après 3 mois
      - `revision_1_completed` (boolean)
      - `revision_2_completed` (boolean)
      - `revision_3_completed` (boolean)
      - `revision_4_completed` (boolean)
      - `revision_5_completed` (boolean)
      - `is_complete` (boolean) - toutes les révisions terminées
      - `created_at` (timestamp)

    - `user_settings`
      - `user_id` (uuid, primary key, foreign key to users)
      - `hazara_enabled` (boolean, default true)
      - `hazara_notifications` (boolean, default true)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Functions
    - `create_hazara_schedule()` - Créer un planning de révision
    - `get_user_hazara_reminders()` - Récupérer les rappels du jour
    - `mark_hazara_revision_completed()` - Marquer une révision comme terminée

  3. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Table pour les plannings de révision Hazara
CREATE TABLE IF NOT EXISTS hazara_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  initial_completion_date timestamptz NOT NULL,
  revision_1_date timestamptz NOT NULL, -- Immédiatement (2ème fois)
  revision_2_date timestamptz NOT NULL, -- Après 1 semaine
  revision_3_date timestamptz NOT NULL, -- Après 1 mois
  revision_4_date timestamptz NOT NULL, -- Après 2 mois
  revision_5_date timestamptz NOT NULL, -- Après 3 mois
  revision_1_completed boolean DEFAULT false,
  revision_2_completed boolean DEFAULT false,
  revision_3_completed boolean DEFAULT false,
  revision_4_completed boolean DEFAULT false,
  revision_5_completed boolean DEFAULT false,
  is_complete boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- Table pour les paramètres utilisateur
CREATE TABLE IF NOT EXISTS user_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  hazara_enabled boolean DEFAULT true,
  hazara_notifications boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE hazara_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- Policies pour hazara_schedules
CREATE POLICY "Users can manage their own hazara schedules"
  ON hazara_schedules
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policies pour user_settings
CREATE POLICY "Users can manage their own settings"
  ON user_settings
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Fonction pour créer un planning de révision Hazara
CREATE OR REPLACE FUNCTION create_hazara_schedule(
  p_user_id uuid,
  p_lesson_id uuid,
  p_completion_date timestamptz DEFAULT now()
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  schedule_id uuid;
BEGIN
  -- Vérifier que l'utilisateur a les droits
  IF auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  -- Créer le planning avec les dates calculées selon la méthode du Rav Meir Mazouz
  INSERT INTO hazara_schedules (
    user_id,
    lesson_id,
    initial_completion_date,
    revision_1_date,  -- Immédiatement (2ème fois)
    revision_2_date,  -- Après 1 semaine
    revision_3_date,  -- Après 1 mois
    revision_4_date,  -- Après 2 mois
    revision_5_date   -- Après 3 mois
  ) VALUES (
    p_user_id,
    p_lesson_id,
    p_completion_date,
    p_completion_date,                    -- Révision 1: immédiatement
    p_completion_date + interval '7 days',   -- Révision 2: après 1 semaine
    p_completion_date + interval '1 month',  -- Révision 3: après 1 mois
    p_completion_date + interval '2 months', -- Révision 4: après 2 mois
    p_completion_date + interval '3 months'  -- Révision 5: après 3 mois
  )
  ON CONFLICT (user_id, lesson_id) 
  DO UPDATE SET
    initial_completion_date = EXCLUDED.initial_completion_date,
    revision_1_date = EXCLUDED.revision_1_date,
    revision_2_date = EXCLUDED.revision_2_date,
    revision_3_date = EXCLUDED.revision_3_date,
    revision_4_date = EXCLUDED.revision_4_date,
    revision_5_date = EXCLUDED.revision_5_date
  RETURNING id INTO schedule_id;

  RETURN schedule_id;
END;
$$;

-- Fonction pour récupérer les rappels Hazara du jour
CREATE OR REPLACE FUNCTION get_user_hazara_reminders(
  p_user_id uuid,
  p_target_date date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  schedule_id uuid,
  lesson_id uuid,
  lesson_name text,
  book_name text,
  revision_number integer,
  revision_date timestamptz,
  days_since_initial integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Vérifier que l'utilisateur a les droits
  IF auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN QUERY
  SELECT 
    hs.id as schedule_id,
    hs.lesson_id,
    l.name as lesson_name,
    b.name as book_name,
    CASE 
      WHEN DATE(hs.revision_1_date) = p_target_date AND NOT hs.revision_1_completed THEN 1
      WHEN DATE(hs.revision_2_date) = p_target_date AND NOT hs.revision_2_completed THEN 2
      WHEN DATE(hs.revision_3_date) = p_target_date AND NOT hs.revision_3_completed THEN 3
      WHEN DATE(hs.revision_4_date) = p_target_date AND NOT hs.revision_4_completed THEN 4
      WHEN DATE(hs.revision_5_date) = p_target_date AND NOT hs.revision_5_completed THEN 5
    END as revision_number,
    CASE 
      WHEN DATE(hs.revision_1_date) = p_target_date AND NOT hs.revision_1_completed THEN hs.revision_1_date
      WHEN DATE(hs.revision_2_date) = p_target_date AND NOT hs.revision_2_completed THEN hs.revision_2_date
      WHEN DATE(hs.revision_3_date) = p_target_date AND NOT hs.revision_3_completed THEN hs.revision_3_date
      WHEN DATE(hs.revision_4_date) = p_target_date AND NOT hs.revision_4_completed THEN hs.revision_4_date
      WHEN DATE(hs.revision_5_date) = p_target_date AND NOT hs.revision_5_completed THEN hs.revision_5_date
    END as revision_date,
    EXTRACT(DAY FROM p_target_date - DATE(hs.initial_completion_date))::integer as days_since_initial
  FROM hazara_schedules hs
  JOIN lessons l ON l.id = hs.lesson_id
  JOIN books b ON b.id = l.book_id
  JOIN user_settings us ON us.user_id = hs.user_id
  WHERE hs.user_id = p_user_id
    AND us.hazara_enabled = true
    AND NOT hs.is_complete
    AND (
      (DATE(hs.revision_1_date) = p_target_date AND NOT hs.revision_1_completed) OR
      (DATE(hs.revision_2_date) = p_target_date AND NOT hs.revision_2_completed) OR
      (DATE(hs.revision_3_date) = p_target_date AND NOT hs.revision_3_completed) OR
      (DATE(hs.revision_4_date) = p_target_date AND NOT hs.revision_4_completed) OR
      (DATE(hs.revision_5_date) = p_target_date AND NOT hs.revision_5_completed)
    )
  ORDER BY revision_number;
END;
$$;

-- Fonction pour marquer une révision comme terminée
CREATE OR REPLACE FUNCTION mark_hazara_revision_completed(
  p_user_id uuid,
  p_schedule_id uuid,
  p_revision_number integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  all_completed boolean := false;
BEGIN
  -- Vérifier que l'utilisateur a les droits
  IF auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  -- Marquer la révision spécifique comme terminée
  UPDATE hazara_schedules 
  SET 
    revision_1_completed = CASE WHEN p_revision_number = 1 THEN true ELSE revision_1_completed END,
    revision_2_completed = CASE WHEN p_revision_number = 2 THEN true ELSE revision_2_completed END,
    revision_3_completed = CASE WHEN p_revision_number = 3 THEN true ELSE revision_3_completed END,
    revision_4_completed = CASE WHEN p_revision_number = 4 THEN true ELSE revision_4_completed END,
    revision_5_completed = CASE WHEN p_revision_number = 5 THEN true ELSE revision_5_completed END
  WHERE id = p_schedule_id AND user_id = p_user_id;

  -- Vérifier si toutes les révisions sont terminées
  SELECT 
    revision_1_completed AND 
    revision_2_completed AND 
    revision_3_completed AND 
    revision_4_completed AND 
    revision_5_completed
  INTO all_completed
  FROM hazara_schedules 
  WHERE id = p_schedule_id;

  -- Marquer comme complètement terminé si toutes les révisions sont faites
  IF all_completed THEN
    UPDATE hazara_schedules 
    SET is_complete = true 
    WHERE id = p_schedule_id;
  END IF;

  RETURN all_completed;
END;
$$;

-- Trigger pour créer automatiquement un planning Hazara quand un cours est terminé
CREATE OR REPLACE FUNCTION auto_create_hazara_schedule()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_has_hazara_enabled boolean := false;
BEGIN
  -- Vérifier si l'utilisateur a activé la Hazara
  SELECT hazara_enabled INTO user_has_hazara_enabled
  FROM user_settings 
  WHERE user_id = NEW.user_id;

  -- Si pas de paramètres, créer avec Hazara activée par défaut
  IF user_has_hazara_enabled IS NULL THEN
    INSERT INTO user_settings (user_id, hazara_enabled, hazara_notifications)
    VALUES (NEW.user_id, true, true)
    ON CONFLICT (user_id) DO NOTHING;
    user_has_hazara_enabled := true;
  END IF;

  -- Créer le planning Hazara si activé
  IF user_has_hazara_enabled THEN
    PERFORM create_hazara_schedule(NEW.user_id, NEW.lesson_id, NEW.completed_at);
  END IF;

  RETURN NEW;
END;
$$;

-- Appliquer le trigger sur user_lesson_progress
CREATE TRIGGER auto_hazara_trigger
  AFTER INSERT ON user_lesson_progress
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_hazara_schedule();

-- Trigger pour mettre à jour updated_at sur user_settings
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();