/*
  # Améliorer le matching des numéros dans la recherche
  
  1. Problème
    - "michna broura tome 3" ne retourne pas en premier les cours de "Tome 3"
    - Les chiffres ne sont pas assez prioritaires dans le scoring
  
  2. Solution
    - Extraire les nombres de la query
    - Booster massivement les résultats qui contiennent ces nombres
    - Améliorer le word_similarity pour les requêtes courtes
*/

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
  query_numbers text[];
BEGIN
  normalized_query := preprocess_text_for_search(query_text);
  query_tokens := extract_search_tokens(query_text);
  
  -- Extraire uniquement les nombres de la query
  SELECT array_agg(token) INTO query_numbers
  FROM unnest(query_tokens) AS token
  WHERE token ~ '^\d+$';
  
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
      -- MEGA BOOST si tous les nombres de la query sont présents
      CASE 
        WHEN array_length(query_numbers, 1) > 0 
        AND (
          SELECT bool_and(l.searchable_text ~ ('\m' || num || '\M'))
          FROM unnest(query_numbers) AS num
        ) THEN 5.0
        ELSE 0
      END as number_match_boost,
      -- Boost si tous les tokens texte présents
      CASE 
        WHEN array_length(query_tokens, 1) > 0 
        AND (
          SELECT bool_and(l.searchable_text LIKE '%' || token || '%')
          FROM unnest(query_tokens) AS token
          WHERE length(token) > 2 AND token !~ '^\d+$'
        ) THEN 1.5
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
      fr.token_match_boost +
      fr.number_match_boost, 
      0
    )::float as fts_rank,
    (
      COALESCE(vr.vec_similarity, 0) * vector_weight +
      COALESCE(
        (fr.text_rank + fr.word_sim * 2 + fr.trigram_sim + fr.token_match_boost + fr.number_match_boost) / 4, 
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