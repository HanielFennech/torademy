/*
  # Fonction pour récupérer les leçons à étudier par groupe d'étude

  1. Nouvelle fonction
    - `get_user_study_group_lessons` - Récupère tous les cours d'un utilisateur organisés par groupe d'étude
      - Retourne les groupes auxquels l'utilisateur appartient
      - Pour chaque groupe, liste les leçons du livre
      - Indique si l'utilisateur a complété chaque leçon
      - Indique si quelqu'un d'autre a pris (claimed) la leçon

  2. Utilité
    - Permet d'afficher sur la home page les cours à étudier par groupe
    - Facilite le suivi de progression dans les groupes d'étude
*/

-- Supprimer la fonction si elle existe
DROP FUNCTION IF EXISTS get_user_study_group_lessons(uuid);

-- Fonction pour récupérer les leçons à étudier par groupe d'étude pour un utilisateur
CREATE OR REPLACE FUNCTION get_user_study_group_lessons(p_user_id uuid)
RETURNS TABLE (
  group_id uuid,
  group_name text,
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
BEGIN
  RETURN QUERY
  WITH user_groups AS (
    SELECT
      usgm.group_id AS ug_group_id,
      usgm.member_id AS ug_member_id,
      sg.book_id AS ug_book_id,
      b.name AS ug_book_name,
      sg.owner_name AS ug_owner_name,
      (SELECT COUNT(*) FROM study_group_members sgm WHERE sgm.group_id = sg.id) AS ug_member_count
    FROM user_study_group_memberships usgm
    JOIN study_groups sg ON usgm.group_id = sg.id
    JOIN books b ON sg.book_id = b.id
    WHERE usgm.user_id = p_user_id
  ),
  group_lessons AS (
    SELECT
      ug.ug_group_id AS gl_group_id,
      ug.ug_book_name AS gl_group_name,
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
  ORDER BY gl.gl_group_id, gl.gl_lesson_order;
END;
$$;
