/*
  # Ajouter date de fin d'étude aux groupes

  1. Modifications
    - Ajouter colonne `end_date` à la table `study_groups`
    - Permettre aux créateurs de fixer une date limite d'étude
    - Afficher un compteur de temps sur la page du groupe

  2. Sécurité
    - Maintenir les politiques RLS existantes
*/

-- Ajouter la colonne end_date à la table study_groups
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'study_groups' AND column_name = 'end_date'
  ) THEN
    ALTER TABLE study_groups ADD COLUMN end_date timestamptz;
  END IF;
END $$;