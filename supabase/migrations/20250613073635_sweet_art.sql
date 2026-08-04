/*
  # Amélioration de la sécurité des mots de passe
  
  1. Changements
    - Création d'une fonction pour valider les mots de passe
    - Ajout d'un trigger pour appliquer la validation lors de l'inscription
    - Implémentation de règles de complexité pour les mots de passe
    
  2. Sécurité
    - Les mots de passe doivent contenir au moins 8 caractères
    - Les mots de passe doivent contenir au moins une majuscule
    - Les mots de passe doivent contenir au moins une minuscule
    - Les mots de passe doivent contenir au moins un chiffre
*/

-- Créer une fonction pour valider les mots de passe
CREATE OR REPLACE FUNCTION public.validate_strong_password(password text)
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  -- Vérifier la longueur minimale
  IF length(password) < 8 THEN
    RETURN false;
  END IF;
  
  -- Vérifier la présence d'au moins une lettre majuscule
  IF NOT password ~ '[A-Z]' THEN
    RETURN false;
  END IF;
  
  -- Vérifier la présence d'au moins une lettre minuscule
  IF NOT password ~ '[a-z]' THEN
    RETURN false;
  END IF;
  
  -- Vérifier la présence d'au moins un chiffre
  IF NOT password ~ '[0-9]' THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;

-- Créer un trigger pour valider les mots de passe lors de l'inscription
CREATE OR REPLACE FUNCTION public.validate_strong_password_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT public.validate_strong_password(NEW.password) THEN
    RAISE EXCEPTION 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre';
  END IF;
  RETURN NEW;
END;
$$;

-- Créer une fonction pour gérer la réinitialisation des mots de passe
CREATE OR REPLACE FUNCTION public.handle_password_reset()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Vérifier si c'est une réinitialisation de mot de passe
  IF OLD.password_hash != NEW.password_hash THEN
    -- Valider le nouveau mot de passe
    IF NOT public.validate_strong_password(NEW.raw_user_meta_data->>'password') THEN
      RAISE EXCEPTION 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;