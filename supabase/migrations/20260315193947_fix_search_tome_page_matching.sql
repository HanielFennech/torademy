/*
  # Fix search for tome/page matching
  
  1. Problem
    - User searches "michna beroura tome 2 page 56"
    - System doesn't find "Michna Broura T2 56 A" from "Tome 2"
    - Book name is "Tome 2", lesson has "michna broura t2 56"
  
  2. Solution
    - Extract numbers from query (tome X, page Y)
    - Boost exact matches on book name + lesson numbers
    - Use word_similarity for better fuzzy matching
*/

-- Fonction pour extraire les tokens importants (nombres, mots clés)
CREATE OR REPLACE FUNCTION extract_search_tokens(input_text text)
RETURNS text[]
LANGUAGE plpgsql IMMUTABLE
AS $$
DECLARE
  cleaned text;
  tokens text[];
BEGIN
  IF input_text IS NULL THEN
    RETURN ARRAY[]::text[];
  END IF;
  
  -- Normaliser
  cleaned := lower(unaccent(input_text));
  
  -- Extraire tous les tokens (mots et nombres)
  tokens := regexp_split_to_array(cleaned, '\s+');
  
  RETURN tokens;
END;
$$;

-- Améliorer hybrid search avec meilleur matching sur tome/page
CREATE OR REPLACE FUNCTION search_lessons_hybrid(
  query_text text,
  query_embedding vector(384),
  match_count int DEFAULT 20,
  vector_weight float DEFAULT 0.4,
  fts_weight float DEFAULT 0.6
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
  query_tokens text[];
BEGIN
  normalized_query := preprocess_text_for_search(query_text);
  query_tokens := extract_search_tokens(query_text);
  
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
      -- FTS basique
      ts_rank_cd(
        to_tsvector('french', l.searchable_text),
        plainto_tsquery('french', normalized_query)
      ) as text_rank,
      -- Word similarity (meilleur pour les requêtes courtes)
      word_similarity(normalized_query, l.searchable_text) as word_sim,
      -- Trigram similarity
      similarity(l.searchable_text, normalized_query) as trigram_sim,
      -- Boost si tous les tokens présents
      CASE 
        WHEN array_length(query_tokens, 1) > 0 
        AND (
          SELECT bool_and(l.searchable_text LIKE '%' || token || '%')
          FROM unnest(query_tokens) AS token
          WHERE length(token) > 2
        ) THEN 2.0
        ELSE 0
      END as token_match_boost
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
    COALESCE(
      fr.text_rank + 
      fr.word_sim * 2 + 
      fr.trigram_sim + 
      fr.token_match_boost, 
      0
    )::float as fts_rank,
    (
      COALESCE(vr.vec_similarity, 0) * vector_weight +
      COALESCE(
        (fr.text_rank + fr.word_sim * 2 + fr.trigram_sim + fr.token_match_boost) / 3, 
        0
      ) * fts_weight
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
