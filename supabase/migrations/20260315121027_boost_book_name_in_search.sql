/*
  # Boost book name in hybrid search for better tome/volume matching
  
  1. Modifications
    - Ajouter book_name dans searchable_text avec poids élevé (3x)
    - Améliorer préprocessing pour nombres (tome, page)
    - Boost exact match sur book_name
  
  2. Objectif
    - Quand on cherche "michna beroura tome 2 page 56"
    - Prioriser les résultats avec book_name contenant "tome 2"
*/

-- Améliorer la fonction preprocess pour préserver les numéros
CREATE OR REPLACE FUNCTION preprocess_text_for_search(input_text text)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
AS $$
BEGIN
  IF input_text IS NULL THEN
    RETURN '';
  END IF;
  
  -- Garder les chiffres et espaces, normaliser accents et casse
  RETURN lower(
    unaccent(
      regexp_replace(input_text, '[^\w\s0-9]', ' ', 'g')
    )
  );
END;
$$;

-- Mettre à jour le trigger pour inclure le nom du livre avec boost
CREATE OR REPLACE FUNCTION update_searchable_text()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  book_name_text text;
BEGIN
  -- Récupérer le nom du livre
  SELECT b.name INTO book_name_text
  FROM books b
  WHERE b.id = NEW.book_id;

  -- Construire le texte avec boost sur book_name (répété 3x)
  NEW.searchable_text := preprocess_text_for_search(
    coalesce(book_name_text, '') || ' ' ||
    coalesce(book_name_text, '') || ' ' ||
    coalesce(book_name_text, '') || ' ' ||
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.description, '') || ' ' ||
    coalesce(NEW.summary, '') || ' ' ||
    coalesce(NEW.text, '') || ' ' ||
    coalesce(array_to_string(NEW.tags, ' '), '') || ' ' ||
    coalesce(NEW.author, '')
  );
  RETURN NEW;
END;
$$;

-- Mettre à jour tous les searchable_text existants avec book name
UPDATE lessons l
SET searchable_text = preprocess_text_for_search(
  coalesce(b.name, '') || ' ' ||
  coalesce(b.name, '') || ' ' ||
  coalesce(b.name, '') || ' ' ||
  coalesce(l.name, '') || ' ' ||
  coalesce(l.description, '') || ' ' ||
  coalesce(l.summary, '') || ' ' ||
  coalesce(l.text, '') || ' ' ||
  coalesce(array_to_string(l.tags, ' '), '') || ' ' ||
  coalesce(l.author, '')
)
FROM books b
WHERE l.book_id = b.id;

-- Améliorer la fonction hybrid search pour extraire les tokens importants
CREATE OR REPLACE FUNCTION search_lessons_hybrid(
  query_text text,
  query_embedding vector(384),
  match_count int DEFAULT 20,
  vector_weight float DEFAULT 0.5,
  fts_weight float DEFAULT 0.5
)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  summary text,
  text text,
  audio_url text,
  pdf_urls text[],
  tags text[],
  author text,
  book_id uuid,
  chapter_id uuid,
  similarity float,
  fts_rank float,
  combined_score float,
  name_he text,
  description_he text,
  summary_he text,
  slug text
)
LANGUAGE plpgsql
AS $$
DECLARE
  normalized_query text;
BEGIN
  normalized_query := preprocess_text_for_search(query_text);
  
  RETURN QUERY
  WITH vector_results AS (
    SELECT
      l.id,
      1 - (l.embedding <=> query_embedding) as vec_similarity
    FROM lessons l
    WHERE 
      l.is_hidden = false
      AND l.embedding IS NOT NULL
  ),
  fts_results AS (
    SELECT
      l.id,
      -- FTS avec configuration française
      ts_rank_cd(
        to_tsvector('french', l.searchable_text),
        plainto_tsquery('french', normalized_query)
      ) as text_rank,
      -- Trigram pour similarité (typos)
      similarity(l.searchable_text, normalized_query) as trigram_sim,
      -- Boost si exact match sur book name dans searchable_text
      CASE 
        WHEN l.searchable_text LIKE '%' || normalized_query || '%' THEN 0.5
        ELSE 0
      END as exact_boost
    FROM lessons l
    WHERE 
      l.is_hidden = false
      AND l.searchable_text IS NOT NULL
  )
  SELECT
    l.id,
    l.name,
    l.description,
    l.summary,
    l.text,
    l.audio_url,
    l.pdf_urls,
    l.tags,
    l.author,
    l.book_id,
    l.chapter_id,
    COALESCE(vr.vec_similarity, 0)::float as similarity,
    COALESCE(fr.text_rank + fr.trigram_sim + fr.exact_boost, 0)::float as fts_rank,
    (
      COALESCE(vr.vec_similarity, 0) * vector_weight +
      COALESCE((fr.text_rank + fr.trigram_sim + fr.exact_boost) / 2, 0) * fts_weight
    )::float as combined_score,
    l.name_he,
    l.description_he,
    l.summary_he,
    l.slug
  FROM lessons l
  LEFT JOIN vector_results vr ON l.id = vr.id
  LEFT JOIN fts_results fr ON l.id = fr.id
  WHERE l.is_hidden = false
    AND (vr.vec_similarity IS NOT NULL OR fr.text_rank IS NOT NULL)
  ORDER BY combined_score DESC
  LIMIT match_count;
END;
$$;
