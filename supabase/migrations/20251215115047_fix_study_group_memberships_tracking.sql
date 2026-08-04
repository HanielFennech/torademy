/*
  # Corriger le suivi des adhésions aux groupes d'étude

  1. Modifications
    - Ajoute une colonne `user_id` à `study_group_members` pour lier directement aux utilisateurs authentifiés
    - Met à jour le trigger pour utiliser ce champ au lieu d'essayer de matcher par nom
    - Rétroactivement met à jour les entrées existantes qui correspondent à des utilisateurs
    
  2. Utilité
    - Permet de suivre correctement tous les groupes d'un utilisateur
    - Fonctionne pour les utilisateurs authentifiés qui rejoignent des groupes
*/

-- Ajouter la colonne user_id à study_group_members si elle n'existe pas déjà
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'study_group_members' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE study_group_members 
    ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Mettre à jour le trigger pour utiliser le user_id
CREATE OR REPLACE FUNCTION record_study_group_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Si un user_id est fourni, enregistrer l'adhésion
  IF NEW.user_id IS NOT NULL THEN
    INSERT INTO user_study_group_memberships (user_id, group_id, member_id)
    VALUES (NEW.user_id, NEW.group_id, NEW.id)
    ON CONFLICT (user_id, group_id) DO UPDATE
    SET member_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Mettre à jour rétroactivement les entrées existantes
-- Essayer de faire correspondre les noms avec les emails d'utilisateurs
UPDATE study_group_members sgm
SET user_id = au.id
FROM auth.users au
WHERE sgm.user_id IS NULL 
  AND au.email = sgm.name;

-- Mettre à jour rétroactivement les entrées existantes avec raw_user_meta_data->>'name'
UPDATE study_group_members sgm
SET user_id = au.id
FROM auth.users au
WHERE sgm.user_id IS NULL 
  AND au.raw_user_meta_data->>'name' = sgm.name;

-- Créer les entrées manquantes dans user_study_group_memberships
-- Utiliser DISTINCT ON pour éviter les doublons
INSERT INTO user_study_group_memberships (user_id, group_id, member_id)
SELECT DISTINCT ON (user_id, group_id)
  sgm.user_id,
  sgm.group_id,
  sgm.id
FROM study_group_members sgm
WHERE sgm.user_id IS NOT NULL
ORDER BY user_id, group_id, joined_at DESC
ON CONFLICT (user_id, group_id) DO UPDATE
SET member_id = EXCLUDED.member_id;