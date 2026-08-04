/*
  # Corriger get_user_study_group_lessons pour inclure TOUS les groupes de l'utilisateur

  1. Problème
    - La fonction ne retourne que les groupes dans user_study_group_memberships
    - Cette table n'est pas complète, elle ne contient qu'une petite partie des adhésions réelles
    
  2. Solution
    - Modifier la CTE user_groups pour inclure TOUS les groupes :
      * Groupes créés par l'utilisateur
      * Groupes où l'utilisateur est membre via study_group_members
      * Groupes où l'utilisateur a pris des leçons
    
  3. Résultat
    - Tous les groupes de l'utilisateur seront affichés, pas seulement ceux dans user_study_group_memberships
*/

DROP FUNCTION IF EXISTS get_user_study_group_lessons(uuid);

CREATE OR REPLACE FUNCTION get_user_study_group_lessons(p_user_id uuid)
RETURNS TABLE (
  group_id uuid,
  group_name text,
  group_created_at timestamptz,
  book_id uuid,
  book_name text,
  owner_name text,
  member_count bigint,
  lesson_id uuid,
  lesson_name text,
  lesson_order integer,
  chapter_name text,
  is_completed boolean,
  completed_at timestamptz,
  is_claimed_by_others boolean,
  claimed_by_name text,
  is_completed_by_someone boolean,
  is_claimed_by_me boolean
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
  WITH user_groups AS (
    -- Tous les groupes de l'utilisateur
    SELECT DISTINCT
      sg.id AS ug_group_id,
      sgm.id AS ug_member_id,
      sg.book_id AS ug_book_id,
      b.name AS ug_book_name,
      sg.owner_name AS ug_owner_name,
      sg.created_at AS ug_created_at,
      (SELECT COUNT(*) FROM study_group_members sgm2 WHERE sgm2.group_id = sg.id) AS ug_member_count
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
  ),
  group_lessons AS (
    SELECT
      ug.ug_group_id AS gl_group_id,
      ug.ug_book_name AS gl_group_name,
      ug.ug_created_at AS gl_created_at,
      ug.ug_book_id AS gl_book_id,
      ug.ug_book_name AS gl_book_name,
      ug.ug_owner_name AS gl_owner_name,
      ug.ug_member_count AS gl_member_count,
      l.id AS gl_lesson_id,
      l.name AS gl_lesson_name,
      l."order" AS gl_lesson_order,
      c.name AS gl_chapter_name,
      ug.ug_member_id AS gl_member_id
    FROM user_groups ug
    JOIN lessons l ON l.book_id = ug.ug_book_id
    LEFT JOIN chapters c ON l.chapter_id = c.id
  )
  SELECT
    gl.gl_group_id,
    gl.gl_group_name,
    gl.gl_created_at,
    gl.gl_book_id,
    gl.gl_book_name,
    gl.gl_owner_name,
    gl.gl_member_count,
    gl.gl_lesson_id,
    gl.gl_lesson_name,
    gl.gl_lesson_order,
    gl.gl_chapter_name,
    COALESCE(lp.completed_at IS NOT NULL, false) AS is_completed,
    lp.completed_at,
    EXISTS(
      SELECT 1
      FROM lesson_progress lp2
      WHERE lp2.group_id = gl.gl_group_id
        AND lp2.lesson_id = gl.gl_lesson_id
        AND lp2.member_id != gl.gl_member_id
        AND lp2.completed_at IS NULL
    ) AS is_claimed_by_others,
    (
      SELECT sgm.name
      FROM lesson_progress lp3
      JOIN study_group_members sgm ON lp3.member_id = sgm.id
      WHERE lp3.group_id = gl.gl_group_id
        AND lp3.lesson_id = gl.gl_lesson_id
        AND lp3.member_id != gl.gl_member_id
        AND lp3.completed_at IS NULL
      LIMIT 1
    ) AS claimed_by_name,
    EXISTS(
      SELECT 1
      FROM lesson_progress lp4
      WHERE lp4.group_id = gl.gl_group_id
        AND lp4.lesson_id = gl.gl_lesson_id
        AND lp4.completed_at IS NOT NULL
    ) AS is_completed_by_someone,
    (lp.member_id IS NOT NULL) AS is_claimed_by_me
  FROM group_lessons gl
  LEFT JOIN lesson_progress lp ON (
    lp.group_id = gl.gl_group_id
    AND lp.lesson_id = gl.gl_lesson_id
    AND lp.member_id = gl.gl_member_id
  )
  ORDER BY gl.gl_created_at DESC, gl.gl_lesson_order;
END;
$$;