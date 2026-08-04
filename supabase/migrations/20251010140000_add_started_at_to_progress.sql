/*
  # Ajout du tracking des cours commencés

  1. Modifications
    - Ajouter `started_at` à `user_lesson_progress`
    - Modifier `completed_at` pour être nullable
    - Permettre aux utilisateurs de créer un enregistrement quand ils commencent un cours

  2. Utilité
    - Permet de tracker les cours commencés mais non terminés
    - Afficher les cours "en cours" dans le dashboard utilisateur
*/

-- Ajouter la colonne started_at si elle n'existe pas
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_lesson_progress' AND column_name = 'started_at'
  ) THEN
    ALTER TABLE user_lesson_progress ADD COLUMN started_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Modifier completed_at pour être nullable
ALTER TABLE user_lesson_progress ALTER COLUMN completed_at DROP NOT NULL;
ALTER TABLE user_lesson_progress ALTER COLUMN completed_at DROP DEFAULT;

-- Mettre à jour les enregistrements existants pour avoir started_at
UPDATE user_lesson_progress
SET started_at = completed_at
WHERE started_at IS NULL AND completed_at IS NOT NULL;

-- Pour les enregistrements sans completed_at, utiliser created_at
UPDATE user_lesson_progress
SET started_at = created_at
WHERE started_at IS NULL;
