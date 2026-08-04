/*
  # Corriger complètement la fonction get_user_study_groups

  1. Modifications
    - Remplace la fonction pour chercher dans toutes les sources possibles :
      * Groupes créés par l'utilisateur (owner_email)
      * Groupes où l'utilisateur est membre (study_group_members via user_id ou email/nom)
      * Groupes où l'utilisateur a pris des leçons
    
  2. Résultat
    - Affiche TOUS les groupes d'un utilisateur, pas seulement ceux dans user_study_group_memberships
*/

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
DECLARE
  user_email_var text;
  user_name_var text;
BEGIN
  -- Récupérer l'email et le nom de l'utilisateur
  SELECT au.email, au.raw_user_meta_data->>'name'
  INTO user_email_var, user_name_var
  FROM auth.users au
  WHERE au.id = p_user_id;

  RETURN QUERY
  SELECT DISTINCT
    sg.id as group_id,
    b.name as group_name,
    b.name as book_name,
    b.id as book_id,
    sg.objective,
    sg.owner_name,
    sg.owner_email,
    sg.is_public,
    (SELECT COUNT(*) FROM study_group_members WHERE group_id = sg.id) as member_count,
    COALESCE(sgm.joined_at, sg.created_at) as joined_at,
    sg.created_at,
    sg.end_date
  FROM study_groups sg
  JOIN books b ON sg.book_id = b.id
  LEFT JOIN study_group_members sgm ON sgm.group_id = sg.id 
    AND (sgm.user_id = p_user_id OR sgm.name = user_email_var OR sgm.name = user_name_var)
  WHERE 
    -- Groupes créés par l'utilisateur
    sg.owner_email = user_email_var
    OR
    -- Groupes où l'utilisateur est membre
    EXISTS (
      SELECT 1 FROM study_group_members m
      WHERE m.group_id = sg.id 
      AND (m.user_id = p_user_id OR m.name = user_email_var OR m.name = user_name_var)
    )
    OR
    -- Groupes où l'utilisateur a pris des leçons
    EXISTS (
      SELECT 1 FROM lesson_progress lp
      JOIN study_group_members m2 ON lp.member_id = m2.id
      WHERE lp.group_id = sg.id 
      AND (m2.user_id = p_user_id OR m2.name = user_email_var OR m2.name = user_name_var)
    )
  ORDER BY joined_at DESC;
END;
$$;