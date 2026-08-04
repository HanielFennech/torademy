/*
  # Corriger la fonction books_with_lessons pour inclure les livres parents
  
  Modifie la fonction pour remonter la hiérarchie complète et inclure tous les livres parents
  quand des sous-livres (à n'importe quel niveau) contiennent des leçons.
  
  Cela permet de trouver "Hok Leisrael Tome 2" même si les leçons sont dans les petits-enfants.
  
  1. Changes
    - Utilise une requête récursive pour remonter toute la hiérarchie
    - Inclut les livres avec leçons directes
    - Inclut les livres avec chapitres contenant des leçons
    - Inclut tous les livres parents de livres contenant des leçons
*/

DROP FUNCTION IF EXISTS books_with_lessons();

CREATE OR REPLACE FUNCTION books_with_lessons()
RETURNS TABLE (book_id uuid)
LANGUAGE sql
STABLE
AS $$
  WITH RECURSIVE 
  -- Livres ayant des leçons directes ou via chapitres
  books_with_content AS (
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
    AND c.book_id IS NOT NULL
  ),
  -- Récursion pour remonter la hiérarchie
  all_parent_books AS (
    -- Livres de base
    SELECT book_id FROM books_with_content
    
    UNION
    
    -- Parents récursifs
    SELECT b.parent_book_id
    FROM all_parent_books apb
    JOIN books b ON b.id = apb.book_id
    WHERE b.parent_book_id IS NOT NULL
  )
  SELECT DISTINCT book_id 
  FROM all_parent_books
  WHERE book_id IS NOT NULL;
$$;
