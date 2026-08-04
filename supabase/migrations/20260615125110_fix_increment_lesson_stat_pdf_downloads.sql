-- Ensure pdf_downloads column exists
ALTER TABLE public.lesson_stats
  ADD COLUMN IF NOT EXISTS pdf_downloads integer NOT NULL DEFAULT 0;

-- Update increment_lesson_stat to handle pdf_downloads
CREATE OR REPLACE FUNCTION increment_lesson_stat(lesson_uuid uuid, stat_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO lesson_stats (lesson_id, listens, downloads, pdf_downloads)
    VALUES (
        lesson_uuid,
        CASE WHEN stat_name = 'listens'       THEN 1 ELSE 0 END,
        CASE WHEN stat_name = 'downloads'     THEN 1 ELSE 0 END,
        CASE WHEN stat_name = 'pdf_downloads' THEN 1 ELSE 0 END
    )
    ON CONFLICT (lesson_id)
    DO UPDATE SET
        listens = CASE
            WHEN stat_name = 'listens'
            THEN lesson_stats.listens + 1
            ELSE lesson_stats.listens
        END,
        downloads = CASE
            WHEN stat_name = 'downloads'
            THEN lesson_stats.downloads + 1
            ELSE lesson_stats.downloads
        END,
        pdf_downloads = CASE
            WHEN stat_name = 'pdf_downloads'
            THEN lesson_stats.pdf_downloads + 1
            ELSE lesson_stats.pdf_downloads
        END;
END;
$$;
