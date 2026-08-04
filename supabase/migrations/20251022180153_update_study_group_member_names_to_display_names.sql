/*
  # Mettre à jour les noms des membres de groupes d'étude

  1. Objectif
    - Remplacer les adresses email utilisées comme noms par les vrais noms d'utilisateurs
    - Améliorer l'affichage dans les groupes d'étude
  
  2. Modifications
    - Pour chaque membre dont le nom est une adresse email valide
    - Rechercher l'utilisateur correspondant dans auth.users
    - Extraire le nom depuis user_metadata.name
    - Mettre à jour le nom dans study_group_members
  
  3. Notes
    - Utilise user_metadata.name ou le début de l'email si le nom n'existe pas
    - Ne modifie que les noms qui sont des emails valides
    - Préserve les noms personnalisés existants
*/

DO $$
DECLARE
  member_record RECORD;
  user_name TEXT;
  user_email TEXT;
BEGIN
  -- Parcourir tous les membres dont le nom ressemble à un email
  FOR member_record IN 
    SELECT id, name, group_id
    FROM study_group_members
    WHERE name LIKE '%@%'
  LOOP
    -- Extraire l'email
    user_email := member_record.name;
    
    -- Chercher l'utilisateur dans auth.users
    SELECT 
      COALESCE(
        raw_user_meta_data->>'name',
        split_part(email, '@', 1)
      )
    INTO user_name
    FROM auth.users
    WHERE email = user_email;
    
    -- Si on a trouvé un utilisateur, mettre à jour le nom
    IF user_name IS NOT NULL AND user_name != '' THEN
      UPDATE study_group_members
      SET name = user_name
      WHERE id = member_record.id;
      
      RAISE NOTICE 'Mis à jour membre % : % -> %', member_record.id, user_email, user_name;
    END IF;
  END LOOP;
END $$;
