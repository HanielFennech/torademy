# Guide de Génération des Embeddings

## Problème
La génération d'embeddings via l'interface Admin peut échouer après quelques leçons à cause de limitations de ressources des Edge Functions Supabase.

## Solution: Script SQL Direct

Utilisez le script SQL ci-dessous pour générer les embeddings **directement dans Supabase**, ce qui est beaucoup plus performant.

---

## Étape 1: Ouvrir l'Éditeur SQL de Supabase

1. Allez sur [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Sélectionnez votre projet
3. Cliquez sur **SQL Editor** dans le menu latéral

---

## Étape 2: Copier-Coller le Script

Copiez et collez le script SQL suivant dans l'éditeur:

```sql
-- Script SQL pour générer les embeddings en batch
-- Ce script utilise l'AI intégrée de Supabase (modèle gte-small)

-- Étape 1: Vérifier combien de leçons n'ont pas d'embedding
SELECT COUNT(*) as lessons_without_embedding
FROM lessons
WHERE embedding IS NULL
  AND (is_hidden IS NULL OR is_hidden = FALSE);

-- Étape 2: Générer les embeddings (traite 10 leçons à la fois)
-- Exécutez ce script plusieurs fois jusqu'à ce que toutes les leçons soient traitées

DO $$
DECLARE
  lesson_record RECORD;
  content_text TEXT;
  generated_embedding vector(384);
  processed_count INT := 0;
  batch_size INT := 10;
BEGIN
  -- Parcourir les leçons sans embedding (batch de 10)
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

      -- Générer l'embedding avec l'AI de Supabase
      generated_embedding := ai.gte_small_embedding(content_text);

      -- Mettre à jour la leçon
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
      )
      ON CONFLICT (lesson_id) DO UPDATE
      SET generated_at = NOW(),
          embedding_model = 'gte-small',
          content_hash = MD5(content_text),
          error_message = NULL;

      processed_count := processed_count + 1;

    EXCEPTION WHEN OTHERS THEN
      -- Logger l'erreur
      INSERT INTO lesson_embeddings_log (lesson_id, generated_at, embedding_model, error_message)
      VALUES (
        lesson_record.id,
        NOW(),
        'gte-small',
        SQLERRM
      )
      ON CONFLICT (lesson_id) DO UPDATE
      SET generated_at = NOW(),
          error_message = SQLERRM;

      RAISE NOTICE 'Erreur pour leçon %: %', lesson_record.id, SQLERRM;
    END;
  END LOOP;

  RAISE NOTICE 'Traité % leçons dans ce batch', processed_count;
END $$;

-- Étape 3: Vérifier la progression
SELECT
  COUNT(*) FILTER (WHERE embedding IS NOT NULL) as with_embedding,
  COUNT(*) FILTER (WHERE embedding IS NULL) as without_embedding,
  COUNT(*) as total
FROM lessons
WHERE (is_hidden IS NULL OR is_hidden = FALSE);
```

---

## Étape 3: Exécuter le Script

1. **Cliquez sur "Run"** (ou `Ctrl+Enter`)
2. Attendez que le batch se termine (environ 5-10 secondes)
3. Regardez les résultats:
   - Combien de leçons ont été traitées
   - Combien restent à traiter
4. **Répétez l'étape 2** jusqu'à ce que `without_embedding = 0`

---

## Script Automatique (Optionnel)

Si vous voulez traiter **toutes les leçons d'un coup** (peut prendre plusieurs minutes):

```sql
DO $$
DECLARE
  lesson_record RECORD;
  content_text TEXT;
  generated_embedding vector(384);
  remaining INT;
  total_processed INT := 0;
BEGIN
  LOOP
    -- Vérifier combien il en reste
    SELECT COUNT(*) INTO remaining
    FROM lessons
    WHERE embedding IS NULL
      AND (is_hidden IS NULL OR is_hidden = FALSE);

    -- Sortir si terminé
    EXIT WHEN remaining = 0;

    -- Traiter un batch de 10
    FOR lesson_record IN (
      SELECT id, name, description, text, summary
      FROM lessons
      WHERE embedding IS NULL
        AND (is_hidden IS NULL OR is_hidden = FALSE)
      LIMIT 10
    )
    LOOP
      BEGIN
        content_text := COALESCE(lesson_record.name, '') || ' ' ||
                       COALESCE(lesson_record.description, '') || ' ' ||
                       COALESCE(lesson_record.summary, '') || ' ' ||
                       COALESCE(SUBSTRING(lesson_record.text, 1, 500), '');

        generated_embedding := ai.gte_small_embedding(content_text);

        UPDATE lessons
        SET embedding = generated_embedding
        WHERE id = lesson_record.id;

        INSERT INTO lesson_embeddings_log (lesson_id, generated_at, embedding_model, content_hash)
        VALUES (lesson_record.id, NOW(), 'gte-small', MD5(content_text))
        ON CONFLICT (lesson_id) DO UPDATE
        SET generated_at = NOW(), content_hash = MD5(content_text), error_message = NULL;

        total_processed := total_processed + 1;

      EXCEPTION WHEN OTHERS THEN
        INSERT INTO lesson_embeddings_log (lesson_id, generated_at, embedding_model, error_message)
        VALUES (lesson_record.id, NOW(), 'gte-small', SQLERRM)
        ON CONFLICT (lesson_id) DO UPDATE SET error_message = SQLERRM;
      END;
    END LOOP;

    -- Pause pour éviter la surcharge
    PERFORM pg_sleep(0.5);

    RAISE NOTICE '% leçons traitées, % restantes', total_processed, remaining;
  END LOOP;

  RAISE NOTICE 'Terminé! % leçons totales traitées', total_processed;
END $$;
```

---

## Vérification Finale

Une fois terminé, vérifiez que tout fonctionne:

```sql
-- Statistiques finales
SELECT
  COUNT(*) FILTER (WHERE embedding IS NOT NULL) as embeddings_generated,
  COUNT(*) FILTER (WHERE embedding IS NULL) as missing_embeddings,
  COUNT(*) as total_lessons
FROM lessons
WHERE (is_hidden IS NULL OR is_hidden = FALSE);

-- Vérifier les erreurs éventuelles
SELECT lesson_id, error_message, generated_at
FROM lesson_embeddings_log
WHERE error_message IS NOT NULL
ORDER BY generated_at DESC
LIMIT 20;
```

---

## Avantages de cette Méthode

✅ **Plus rapide**: Traite 10 leçons en quelques secondes
✅ **Plus fiable**: Pas de timeout des Edge Functions
✅ **Gratuit**: Utilise l'AI intégrée de Supabase
✅ **Contrôle total**: Vous voyez la progression en temps réel

---

## Problèmes Courants

**Q: Le script échoue avec "function ai.gte_small_embedding does not exist"**
R: Assurez-vous que l'extension `pgai` est activée dans votre projet Supabase.

**Q: J'ai une erreur "out of memory"**
R: Réduisez la taille du batch (changez `LIMIT 10` en `LIMIT 5`)

**Q: Certaines leçons échouent systématiquement**
R: Vérifiez les logs avec la dernière requête de vérification. Le champ `text` est peut-être trop long ou contient des caractères spéciaux.

---

Bon courage! 🚀
