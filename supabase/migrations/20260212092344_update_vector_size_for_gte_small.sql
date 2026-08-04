/*
  # Adapter la recherche vectorielle pour gte-small (384 dimensions)

  1. Changements
    - Supprime l'ancienne colonne embedding (1536 dimensions pour OpenAI)
    - Crée une nouvelle colonne embedding (384 dimensions pour gte-small de Supabase)
    - Supprime et recrée l'index HNSW
    - Met à jour la fonction search_lessons_semantic pour accepter vector(384)

  2. Notes importantes
    - gte-small est le modèle d'embedding GRATUIT de Supabase
    - Génère des vecteurs de 384 dimensions
    - Pas besoin de clé API OpenAI
    - Performance similaire pour la plupart des cas d'usage
*/

-- Supprimer l'ancien index
DROP INDEX IF EXISTS lessons_embedding_idx;

-- Supprimer l'ancienne colonne embedding (1536 dimensions)
ALTER TABLE lessons DROP COLUMN IF EXISTS embedding;

-- Ajouter la nouvelle colonne embedding (384 dimensions pour gte-small)
ALTER TABLE lessons ADD COLUMN embedding vector(384);

-- Recréer l'index HNSW pour les nouveaux vecteurs
CREATE INDEX lessons_embedding_idx ON lessons 
USING hnsw (embedding vector_cosine_ops);

-- Mettre à jour la fonction de recherche pour accepter vector(384)
CREATE OR REPLACE FUNCTION search_lessons_semantic(
  query_embedding vector(384),
  match_count int DEFAULT 20,
  similarity_threshold float DEFAULT 0.3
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
  name_he text,
  description_he text,
  summary_he text,
  slug text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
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
    1 - (l.embedding <=> query_embedding) as similarity,
    l.name_he,
    l.description_he,
    l.summary_he,
    l.slug
  FROM lessons l
  WHERE 
    l.is_hidden = false
    AND l.embedding IS NOT NULL
    AND 1 - (l.embedding <=> query_embedding) > similarity_threshold
  ORDER BY l.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
