/*
  # Activer la recherche vectorielle avec pgvector

  1. Activation de l'extension
    - Active l'extension `vector` pour permettre le stockage et la recherche de vecteurs

  2. Nouvelles Colonnes
    - Ajoute `embedding` (vector(1536)) à la table `lessons`
      - Stocke les embeddings OpenAI text-embedding-3-small (1536 dimensions)
      - Utilisé pour la recherche sémantique avancée

  3. Index
    - Crée un index HNSW (Hierarchical Navigable Small World) sur la colonne embedding
      - Accélère considérablement les recherches de similarité vectorielle
      - Opérateur <=> pour la distance cosinus

  4. Fonction de recherche
    - `search_lessons_semantic(query_embedding, match_count, similarity_threshold)`
      - Recherche les cours les plus similaires sémantiquement
      - Retourne les résultats triés par similarité
      - Filtre automatiquement les cours cachés

  5. Notes importantes
    - Les embeddings doivent être générés via l'edge function
    - La recherche utilise la distance cosinus (1 - cosine_similarity)
    - Plus la distance est petite, plus la similarité est grande
*/

-- Activer l'extension pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Ajouter la colonne embedding à la table lessons
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'lessons' AND column_name = 'embedding'
  ) THEN
    ALTER TABLE lessons ADD COLUMN embedding vector(1536);
  END IF;
END $$;

-- Créer un index HNSW pour accélérer les recherches vectorielles
-- L'index HNSW est optimal pour les recherches de similarité à grande échelle
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE tablename = 'lessons' AND indexname = 'lessons_embedding_idx'
  ) THEN
    CREATE INDEX lessons_embedding_idx ON lessons 
    USING hnsw (embedding vector_cosine_ops);
  END IF;
END $$;

-- Fonction pour rechercher les cours par similarité sémantique
CREATE OR REPLACE FUNCTION search_lessons_semantic(
  query_embedding vector(1536),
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

-- Créer une table pour tracker les embeddings générés et leur statut
CREATE TABLE IF NOT EXISTS lesson_embeddings_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  generated_at timestamptz DEFAULT now(),
  embedding_model text DEFAULT 'text-embedding-3-small',
  content_hash text,
  error_message text,
  UNIQUE(lesson_id, embedding_model)
);

ALTER TABLE lesson_embeddings_log ENABLE ROW LEVEL SECURITY;

-- Seuls les admins peuvent voir les logs d'embeddings
CREATE POLICY "Admins can view embedding logs"
  ON lesson_embeddings_log FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Fonction pour obtenir les cours sans embedding (utile pour la génération en batch)
CREATE OR REPLACE FUNCTION get_lessons_without_embedding(batch_size int DEFAULT 50)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  summary text,
  text text,
  tags text[]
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
    l.tags
  FROM lessons l
  WHERE 
    l.embedding IS NULL
    AND l.is_hidden = false
  ORDER BY l.created_at DESC
  LIMIT batch_size;
END;
$$;