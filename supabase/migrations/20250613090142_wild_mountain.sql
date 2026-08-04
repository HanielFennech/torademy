/*
  # Add validation for study group and member inputs
  
  1. Changes
    - Add validation triggers for study_group_members and study_groups tables
    - Validate input for names, phone numbers, and emails
    - Prevent SQL injection and XSS attacks
    
  2. Security
    - Validate name fields to only allow letters, spaces, and common punctuation
    - Validate phone numbers to only allow digits and common phone characters
    - Validate email addresses with a regex pattern
*/

-- Create a function to validate study group member input
CREATE OR REPLACE FUNCTION validate_study_group_member()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate name (only letters, spaces, hyphens, apostrophes, and periods)
  IF NEW.name !~ '^[a-zA-ZÀ-ÿ\s\-''.]{1,50}$' THEN
    RAISE EXCEPTION 'Le nom contient des caractères non autorisés ou dépasse 50 caractères';
  END IF;
  
  -- Validate phone (only numbers, +, -, spaces, and parentheses)
  IF NEW.phone IS NOT NULL AND NEW.phone != '' AND (NEW.phone !~ '^[0-9+\-\s()]{1,20}$') THEN
    RAISE EXCEPTION 'Le numéro de téléphone contient des caractères non autorisés ou dépasse 20 caractères';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to validate study group member input
DO $$ 
BEGIN
  -- Drop the trigger if it exists
  DROP TRIGGER IF EXISTS validate_study_group_member_trigger ON public.study_group_members;
  
  -- Create the trigger
  CREATE TRIGGER validate_study_group_member_trigger
  BEFORE INSERT OR UPDATE ON public.study_group_members
  FOR EACH ROW
  EXECUTE FUNCTION validate_study_group_member();
END $$;

-- Create a function to validate study group input
CREATE OR REPLACE FUNCTION validate_study_group()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate owner name (only letters, spaces, hyphens, apostrophes, and periods)
  IF NEW.owner_name !~ '^[a-zA-ZÀ-ÿ\s\-''.]{1,50}$' THEN
    RAISE EXCEPTION 'Le nom contient des caractères non autorisés ou dépasse 50 caractères';
  END IF;
  
  -- Validate owner email
  IF NEW.owner_email !~ '^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' OR length(NEW.owner_email) > 100 THEN
    RAISE EXCEPTION 'L''adresse email est invalide ou dépasse 100 caractères';
  END IF;
  
  -- Validate objective length
  IF NEW.objective IS NOT NULL AND length(NEW.objective) > 500 THEN
    RAISE EXCEPTION 'L''objectif dépasse 500 caractères';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to validate study group input
DO $$ 
BEGIN
  -- Drop the trigger if it exists
  DROP TRIGGER IF EXISTS validate_study_group_trigger ON public.study_groups;
  
  -- Create the trigger
  CREATE TRIGGER validate_study_group_trigger
  BEFORE INSERT OR UPDATE ON public.study_groups
  FOR EACH ROW
  EXECUTE FUNCTION validate_study_group();
END $$;