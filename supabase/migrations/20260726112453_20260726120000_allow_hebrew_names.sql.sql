/*
  # Allow Hebrew characters in study group member and owner names

  Updates the validation functions to accept Hebrew letters (\u0590-\u05FF)
  in addition to Latin letters, numbers, spaces, hyphens, apostrophes, periods, @ and _.
*/

CREATE OR REPLACE FUNCTION validate_study_group_member()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate name (Latin + Hebrew letters, numbers, spaces, hyphens, apostrophes, periods, @ and _)
  IF NEW.name !~ '^[a-zA-Z0-9À-ÿ\u0590-\u05FF\s\-''.@_]{1,50}$' THEN
    RAISE EXCEPTION 'Le nom contient des caractères non autorisés ou dépasse 50 caractères';
  END IF;

  -- Validate phone (only numbers, +, -, spaces, and parentheses)
  IF NEW.phone IS NOT NULL AND NEW.phone != '' AND (NEW.phone !~ '^[0-9+\-\s()]{1,20}$') THEN
    RAISE EXCEPTION 'Le numéro de téléphone contient des caractères non autorisés ou dépasse 20 caractères';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION validate_study_group()
RETURNS TRIGGER AS $$
BEGIN
  -- Validate owner name (Latin + Hebrew letters, numbers, spaces, hyphens, apostrophes, periods, @ and _)
  IF NEW.owner_name !~ '^[a-zA-Z0-9À-ÿ\u0590-\u05FF\s\-''.@_]{1,50}$' THEN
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