
/*
  # Drop unused indexes to free RAM and storage

  ## Changes
  - Drop `lessons_searchable_text_trgm_idx` (trigram index, 6.8 MB, 0 uses)
  - Drop `lessons_searchable_text_fts_idx` (full-text search index, 3.3 MB, 0 uses)
  - Drop `idx_lessons_tags` (GIN index on tags column, 200 kB, 0 uses)

  ## Reason
  These indexes have never been used (0 scans since last stats reset).
  The app uses pgvector semantic search and client-side filtering instead.
  Dropping them frees ~10 MB of disk + RAM that PostgreSQL keeps loaded.
*/

DROP INDEX IF EXISTS public.lessons_searchable_text_trgm_idx;
DROP INDEX IF EXISTS public.lessons_searchable_text_fts_idx;
DROP INDEX IF EXISTS public.idx_lessons_tags;
