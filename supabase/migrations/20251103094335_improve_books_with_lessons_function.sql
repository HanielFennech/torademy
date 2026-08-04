/*
  # Améliorer la fonction books_with_lessons
  
  Modifie la fonction pour inclure non seulement les livres avec des leçons directement associées,
  mais aussi les livres qui ont des chapitres contenant des leçons.
  
  1. Changes
    - books_with_lessons() retourne maintenant les livres avec leçons directes OU via chapitres
    - Permet de trouver des livres comme "Hok Leisrael Tome 2" dans le Seder Yomi
*/

-- Drop and recreate the function with improved logic
DROP FUNCTION IF EXISTS books_with_lessons();

CREATE OR REPLACE FUNCTION books_with_lessons()
RETURNS TABLE (book_id uuid)
LANGUAGE sql
STABLE
AS $$
  -- Livres avec leçons directement associées
  SELECT DISTINCT l.book_id 
  FROM lessons l
  WHERE l.book_id IS NOT NULL
  
  UNION
  
  -- Livres avec des chapitres contenant des leçons
  SELECT DISTINCT c.book_id
  FROM chapters c
  WHERE EXISTS (
    SELECT 1 
    FROM lessons l 
    WHERE l.chapter_id = c.id
  )
  AND c.book_id IS NOT NULL;
$$;
