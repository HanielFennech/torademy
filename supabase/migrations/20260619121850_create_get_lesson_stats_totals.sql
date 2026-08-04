CREATE OR REPLACE FUNCTION public.get_lesson_stats_totals()
RETURNS TABLE(total_listens bigint, total_pdf_downloads bigint)
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT
    COALESCE(SUM(listens), 0)::bigint AS total_listens,
    COALESCE(SUM(pdf_downloads), 0)::bigint AS total_pdf_downloads
  FROM public.lesson_stats;
$$;