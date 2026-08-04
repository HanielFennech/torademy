/*
  Script SQL pour générer les embeddings directement dans Supabase

  Ce script utilise l'AI intégrée de Supabase pour générer les embeddings
  de toutes les leçons qui n'en ont pas encore.

  IMPORTANT: Exécutez ce script directement dans l'éditeur SQL de Supabase

  Le script traite les leçons en batch de 10 pour éviter les problèmes de timeout.
*/

-- Fonction pour générer les embeddings d'un batch de leçons
CREATE OR REPLACE FUNCTION generate_lesson_embeddings_batch(batch_size INT DEFAULT 10)
RETURNS TABLE (
  lesson_id UUID,
  success BOOLEAN,
  error_message TEXT
) LANGUAGE plpgsql AS $$
DECLARE
  lesson_record RECORD;
  content_text TEXT;
  generated_embedding vector(384);
  processed_count INT := 0;
BEGIN
  -- Parcourir les leçons sans embedding
  FOR lesson_record IN (
    SELECT id, name, description, text, summary
    FROM lessons
    WHERE embedding IS NULL
      AND (is_hidden IS NULL OR is_hidden = FALSE)
    LIMIT batch_size
  )
  LOOP
    BEGIN
      -- Construire le contenu à encoder
      content_text := COALESCE(lesson_record.name, '') || ' ' ||
                     COALESCE(lesson_record.description, '') || ' ' ||
                     COALESCE(lesson_record.summary, '') || ' ' ||
                     COALESCE(SUBSTRING(lesson_record.text, 1, 500), '');

      -- Générer l'embedding avec l'AI de Supabase (modèle gte-small)
      generated_embedding := ai.gte_small_embedding(content_text);

      -- Mettre à jour la leçon avec l'embedding
      UPDATE lessons
      SET embedding = generated_embedding
      WHERE id = lesson_record.id;

      -- Logger le succès
      INSERT INTO lesson_embeddings_log (lesson_id, generated_at, embedding_model, content_hash)
      VALUES (
        lesson_record.id,
        NOW(),
        'gte-small',
        MD5(content_text)
      );

      processed_count := processed_count + 1;

      -- Retourner le succès
      RETURN QUERY SELECT lesson_record.id, TRUE, NULL::TEXT;

    EXCEPTION WHEN OTHERS THEN
      -- Logger l'erreur
      INSERT INTO lesson_embeddings_log (lesson_id, generated_at, embedding_model, error_message)
      VALUES (
        lesson_record.id,
        NOW(),
        'gte-small',
        SQLERRM
      );

      -- Retourner l'erreur
      RETURN QUERY SELECT lesson_record.id, FALSE, SQLERRM;
    END;
  END LOOP;

  RAISE NOTICE 'Processed % lessons in this batch', processed_count;
END;
$$;

-- Fonction pour obtenir le nombre de leçons restantes
CREATE OR REPLACE FUNCTION get_lessons_without_embeddings_count()
RETURNS INTEGER LANGUAGE sql AS $$
  SELECT COUNT(*)::INTEGER
  FROM lessons
  WHERE embedding IS NULL
    AND (is_hidden IS NULL OR is_hidden = FALSE);
$$;

/*
  INSTRUCTIONS D'UTILISATION:

  1. Vérifiez combien de leçons n'ont pas d'embedding:
     SELECT get_lessons_without_embeddings_count();

  2. Générez les embeddings par batch de 10:
     SELECT * FROM generate_lesson_embeddings_batch(10);

  3. Répétez l'étape 2 jusqu'à ce que toutes les leçons aient un embedding
     (vous pouvez l'exécuter plusieurs fois manuellement, ou créer une boucle)

  4. Pour traiter TOUTES les leçons automatiquement (peut être long):
     DO $$
     DECLARE
       remaining INT;
     BEGIN
       LOOP
         -- Vérifier combien il en reste
         SELECT get_lessons_without_embeddings_count() INTO remaining;

         -- Sortir si terminé
         EXIT WHEN remaining = 0;

         -- Traiter un batch
         PERFORM * FROM generate_lesson_embeddings_batch(10);

         -- Pause pour éviter la surcharge (1 seconde)
         PERFORM pg_sleep(1);

         RAISE NOTICE '% leçons restantes', remaining;
       END LOOP;

       RAISE NOTICE 'Tous les embeddings ont été générés!';
     END $$;
*/
