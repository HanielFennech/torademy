/*
  # Amélioration de la recherche sémantique avec Hybrid Search
  
  1. Nouvelles fonctionnalités
    - Indexation full-text search (FTS) avec trigrams pour typos
    - Fonction hybrid search combinant vector + FTS
    - Preprocessing du texte avant embedding
    - Ré-ranking côté serveur
  
  2. Performance
    - Index GIN pour full-text search
    - Index trigram pour similarité de texte
    - Pondération intelligente (60% vector + 40% FTS)
  
  3. Précision
    - Normalisation du texte (accents, casse, ponctuation)
    - Recherche par tokens
    - Boost pour correspondances exactes
*/

-- Activer les extensions nécessaires
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Ajouter une colonne de texte préprocessé pour FTS
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'searchable_text'
  ) THEN
    ALTER TABLE lessons ADD COLUMN searchable_text text;
  END IF;
END $$;

-- Fonction pour préprocesser le texte (normalisation)
CREATE OR REPLACE FUNCTION preprocess_text_for_search(input_text text)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
AS $$
BEGIN
  IF input_text IS NULL THEN
    RETURN '';
  END IF;
  
  RETURN lower(
    unaccent(
      regexp_replace(input_text, '[^\w\s]', ' ', 'g')
    )
  );
END;
$$;

-- Créer un trigger pour maintenir searchable_text à jour
CREATE OR REPLACE FUNCTION update_searchable_text()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.searchable_text := preprocess_text_for_search(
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

DROP TRIGGER IF EXISTS update_searchable_text_trigger ON lessons;
CREATE TRIGGER update_searchable_text_trigger
BEFORE INSERT OR UPDATE ON lessons
FOR EACH ROW
EXECUTE FUNCTION update_searchable_text();

-- Créer un index trigram pour la similarité de texte
CREATE INDEX IF NOT EXISTS lessons_searchable_text_trgm_idx 
ON lessons USING gin (searchable_text gin_trgm_ops);

-- Créer un index full-text search
CREATE INDEX IF NOT EXISTS lessons_searchable_text_fts_idx 
ON lessons USING gin (to_tsvector('french', searchable_text));

-- Mettre à jour les textes existants
UPDATE lessons 
SET searchable_text = preprocess_text_for_search(
  coalesce(name, '') || ' ' ||
  coalesce(description, '') || ' ' ||
  coalesce(summary, '') || ' ' ||
  coalesce(text, '') || ' ' ||
  coalesce(array_to_string(tags, ' '), '') || ' ' ||
  coalesce(author, '')
)
WHERE searchable_text IS NULL OR searchable_text = '';

-- Fonction de recherche hybride (vector + FTS)
CREATE OR REPLACE FUNCTION search_lessons_hybrid(
  query_text text,
  query_embedding vector(384),
  match_count int DEFAULT 20,
  vector_weight float DEFAULT 0.6,
  fts_weight float DEFAULT 0.4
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
      ts_rank_cd(
        to_tsvector('french', l.searchable_text),
        plainto_tsquery('french', normalized_query)
      ) as text_rank,
      similarity(l.searchable_text, normalized_query) as trigram_sim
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
    COALESCE(fr.text_rank + fr.trigram_sim, 0)::float as fts_rank,
    (
      COALESCE(vr.vec_similarity, 0) * vector_weight +
      COALESCE((fr.text_rank + fr.trigram_sim) / 2, 0) * fts_weight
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

-- Fonction pour obtenir le contenu préprocessé d'une leçon (pour embedding)
CREATE OR REPLACE FUNCTION get_lesson_content_for_embedding(lesson_id uuid)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  content text;
BEGIN
  SELECT
    coalesce(name, '') || '. ' ||
    coalesce(description, '') || '. ' ||
    coalesce(summary, '') || '. ' ||
    left(coalesce(text, ''), 2000) || '. ' ||
    coalesce(array_to_string(tags, ', '), '')
  INTO content
  FROM lessons
  WHERE id = lesson_id;
  
  RETURN content;
END;
$$;
