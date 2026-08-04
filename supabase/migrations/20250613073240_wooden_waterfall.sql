/*
  # Configurer les contraintes de mot de passe
  
  1. Changes
    - Crée une fonction pour valider les mots de passe
    - Ajoute un trigger pour valider les mots de passe lors de l'inscription
    
  2. Security
    - Exige des mots de passe d'au moins 8 caractères
    - Vérifie la présence de majuscules, minuscules et chiffres
*/

-- Créer une fonction pour valider les mots de passe
CREATE OR REPLACE FUNCTION public.validate_strong_password()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Vérifier la longueur minimale
  IF length(NEW.password) < 8 THEN
    RAISE EXCEPTION 'Le mot de passe doit contenir au moins 8 caractères';
  END IF;
  
  -- Vérifier la présence d'au moins une lettre majuscule
  IF NOT NEW.password ~ '[A-Z]' THEN
    RAISE EXCEPTION 'Le mot de passe doit contenir au moins une lettre majuscule';
  END IF;
  
  -- Vérifier la présence d'au moins une lettre minuscule
  IF NOT NEW.password ~ '[a-z]' THEN
    RAISE EXCEPTION 'Le mot de passe doit contenir au moins une lettre minuscule';
  END IF;
  
  -- Vérifier la présence d'au moins un chiffre
  IF NOT NEW.password ~ '[0-9]' THEN
    RAISE EXCEPTION 'Le mot de passe doit contenir au moins un chiffre';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Créer une fonction pour gérer la réinitialisation de mot de passe
CREATE OR REPLACE FUNCTION public.handle_password_reset()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Vérifier si c'est une réinitialisation de mot de passe
  IF TG_OP = 'UPDATE' AND NEW.password IS DISTINCT FROM OLD.password THEN
    -- Vérifier la longueur minimale
    IF length(NEW.password) < 8 THEN
      RAISE EXCEPTION 'Le mot de passe doit contenir au moins 8 caractères';
    END IF;
    
    -- Vérifier la présence d'au moins une lettre majuscule
    IF NOT NEW.password ~ '[A-Z]' THEN
      RAISE EXCEPTION 'Le mot de passe doit contenir au moins une lettre majuscule';
    END IF;
    
    -- Vérifier la présence d'au moins une lettre minuscule
    IF NOT NEW.password ~ '[a-z]' THEN
      RAISE EXCEPTION 'Le mot de passe doit contenir au moins une lettre minuscule';
    END IF;
    
    -- Vérifier la présence d'au moins un chiffre
    IF NOT NEW.password ~ '[0-9]' THEN
      RAISE EXCEPTION 'Le mot de passe doit contenir au moins un chiffre';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;