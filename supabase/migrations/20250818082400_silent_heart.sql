/*
  # Add Hazara disable option and user groups tracking

  1. New Tables
    - `user_hazara_disabled_lessons`
      - `user_id` (uuid, foreign key to users)
      - `lesson_id` (uuid, foreign key to lessons)
      - `disabled_at` (timestamp)
    - `user_study_group_memberships`
      - `user_id` (uuid, foreign key to users)
      - `group_id` (uuid, foreign key to study_groups)
      - `member_id` (uuid, foreign key to study_group_members)
      - `joined_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for users to manage their own data

  3. Functions
    - Update Hazara creation to check disabled lessons
    - Add function to get user's study groups
*/

-- Table pour désactiver la Hazara sur certains cours
CREATE TABLE IF NOT EXISTS user_hazara_disabled_lessons (
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  disabled_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

ALTER TABLE user_hazara_disabled_lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own disabled lessons"
  ON user_hazara_disabled_lessons
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Table pour suivre les groupes d'étude de l'utilisateur
CREATE TABLE IF NOT EXISTS user_study_group_memberships (
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id uuid REFERENCES study_groups(id) ON DELETE CASCADE,
  member_id uuid REFERENCES study_group_members(id) ON DELETE CASCADE,
  joined_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, group_id)
);

ALTER TABLE user_study_group_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own memberships"
  ON user_study_group_memberships
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own memberships"
  ON user_study_group_memberships
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Fonction pour obtenir les groupes d'étude d'un utilisateur
CREATE OR REPLACE FUNCTION get_user_study_groups(p_user_id uuid)
RETURNS TABLE (
  group_id uuid,
  group_name text,
  book_name text,
  book_id uuid,
  objective text,
  owner_name text,
  owner_email text,
  is_public boolean,
  member_count bigint,
  joined_at timestamptz,
  created_at timestamptz,
  end_date timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    sg.id as group_id,
    b.name as group_name,
    b.name as book_name,
    b.id as book_id,
    sg.objective,
    sg.owner_name,
    sg.owner_email,
    sg.is_public,
    (SELECT COUNT(*) FROM study_group_members WHERE group_id = sg.id) as member_count,
    usgm.joined_at,
    sg.created_at,
    sg.end_date
  FROM user_study_group_memberships usgm
  JOIN study_groups sg ON usgm.group_id = sg.id
  JOIN books b ON sg.book_id = b.id
  WHERE usgm.user_id = p_user_id
  ORDER BY usgm.joined_at DESC;
END;
$$;

-- Fonction pour désactiver/activer la Hazara pour un cours
CREATE OR REPLACE FUNCTION toggle_hazara_for_lesson(
  p_user_id uuid,
  p_lesson_id uuid,
  p_disable boolean
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Vérifier que l'utilisateur est authentifié
  IF auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_disable THEN
    -- Désactiver la Hazara pour ce cours
    INSERT INTO user_hazara_disabled_lessons (user_id, lesson_id)
    VALUES (p_user_id, p_lesson_id)
    ON CONFLICT (user_id, lesson_id) DO NOTHING;
    
    -- Supprimer le planning Hazara existant s'il existe
    DELETE FROM hazara_schedules 
    WHERE user_id = p_user_id AND lesson_id = p_lesson_id;
  ELSE
    -- Réactiver la Hazara pour ce cours
    DELETE FROM user_hazara_disabled_lessons 
    WHERE user_id = p_user_id AND lesson_id = p_lesson_id;
  END IF;

  RETURN true;
END;
$$;

-- Mettre à jour la fonction de création automatique de Hazara
CREATE OR REPLACE FUNCTION auto_create_hazara_schedule()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_settings_record RECORD;
  initial_date timestamptz;
BEGIN
  -- Vérifier si l'utilisateur a activé la Hazara
  SELECT hazara_enabled INTO user_settings_record
  FROM user_settings 
  WHERE user_id = NEW.user_id;
  
  -- Si pas de paramètres ou Hazara désactivée, ne rien faire
  IF user_settings_record IS NULL OR user_settings_record.hazara_enabled = false THEN
    RETURN NEW;
  END IF;
  
  -- Vérifier si l'utilisateur a désactivé la Hazara pour ce cours spécifique
  IF EXISTS (
    SELECT 1 FROM user_hazara_disabled_lessons 
    WHERE user_id = NEW.user_id AND lesson_id = NEW.lesson_id
  ) THEN
    RETURN NEW;
  END IF;
  
  -- Utiliser la date de completion ou maintenant
  initial_date := COALESCE(NEW.completed_at, now());
  
  -- Créer le planning de révision
  INSERT INTO hazara_schedules (
    user_id,
    lesson_id,
    initial_completion_date,
    revision_1_date,
    revision_2_date,
    revision_3_date,
    revision_4_date,
    revision_5_date
  ) VALUES (
    NEW.user_id,
    NEW.lesson_id,
    initial_date,
    initial_date + interval '1 day',    -- Révision immédiate (lendemain)
    initial_date + interval '1 week',   -- Après 1 semaine
    initial_date + interval '1 month',  -- Après 1 mois
    initial_date + interval '2 months', -- Après 2 mois
    initial_date + interval '3 months'  -- Après 3 mois
  )
  ON CONFLICT (user_id, lesson_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Fonction pour enregistrer l'adhésion à un groupe d'étude
CREATE OR REPLACE FUNCTION record_study_group_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_email_from_member text;
  user_id_found uuid;
BEGIN
  -- Récupérer l'email du membre depuis la table study_group_members
  SELECT sgm.name INTO user_email_from_member
  FROM study_group_members sgm
  WHERE sgm.id = NEW.id;
  
  -- Essayer de trouver un utilisateur avec cet email
  SELECT au.id INTO user_id_found
  FROM auth.users au
  WHERE au.email = user_email_from_member;
  
  -- Si un utilisateur correspondant est trouvé, enregistrer l'adhésion
  IF user_id_found IS NOT NULL THEN
    INSERT INTO user_study_group_memberships (user_id, group_id, member_id)
    VALUES (user_id_found, NEW.group_id, NEW.id)
    ON CONFLICT (user_id, group_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Créer le trigger pour enregistrer automatiquement les adhésions
DROP TRIGGER IF EXISTS record_membership_trigger ON study_group_members;
CREATE TRIGGER record_membership_trigger
  AFTER INSERT ON study_group_members
  FOR EACH ROW
  EXECUTE FUNCTION record_study_group_membership();