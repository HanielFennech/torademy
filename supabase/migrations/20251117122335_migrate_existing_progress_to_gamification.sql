/*
  # Migration historique vers gamification
  
  1. Objectif
    - Récupérer tout l'historique des cours complétés
    - Initialiser les user_stats pour tous les utilisateurs existants
    - Calculer les séries (streaks) basées sur l'historique
    - Débloquer les succès rétroactivement
  
  2. Processus
    - Pour chaque utilisateur ayant complété des cours
    - Compter le total de cours
    - Calculer la série actuelle basée sur les dates
    - Calculer la meilleure série historique
    - Initialiser user_stats
    - Débloquer les succès correspondants
*/

-- Function to calculate streak from lesson history
CREATE OR REPLACE FUNCTION calculate_user_streak_from_history(p_user_id uuid)
RETURNS TABLE (current_streak integer, longest_streak integer) AS $$
DECLARE
  v_dates date[];
  v_current_streak integer := 0;
  v_longest_streak integer := 0;
  v_temp_streak integer := 0;
  v_prev_date date := NULL;
  v_date date;
  v_today date := CURRENT_DATE;
BEGIN
  -- Get all unique dates of completed lessons
  SELECT ARRAY_AGG(DISTINCT DATE(completed_at) ORDER BY DATE(completed_at))
  INTO v_dates
  FROM user_lesson_progress
  WHERE user_id = p_user_id AND completed_at IS NOT NULL;
  
  IF v_dates IS NULL OR array_length(v_dates, 1) = 0 THEN
    RETURN QUERY SELECT 0, 0;
    RETURN;
  END IF;
  
  -- Calculate streaks
  FOREACH v_date IN ARRAY v_dates
  LOOP
    IF v_prev_date IS NULL THEN
      v_temp_streak := 1;
    ELSIF v_date = v_prev_date + 1 THEN
      v_temp_streak := v_temp_streak + 1;
    ELSE
      v_longest_streak := GREATEST(v_longest_streak, v_temp_streak);
      v_temp_streak := 1;
    END IF;
    
    v_prev_date := v_date;
  END LOOP;
  
  v_longest_streak := GREATEST(v_longest_streak, v_temp_streak);
  
  -- Calculate current streak
  IF v_dates[array_length(v_dates, 1)] = v_today THEN
    v_current_streak := v_temp_streak;
  ELSIF v_dates[array_length(v_dates, 1)] = v_today - 1 THEN
    v_current_streak := v_temp_streak;
  ELSE
    v_current_streak := 0;
  END IF;
  
  RETURN QUERY SELECT v_current_streak, v_longest_streak;
END;
$$ LANGUAGE plpgsql;

-- Main migration function
CREATE OR REPLACE FUNCTION migrate_existing_user_progress()
RETURNS void AS $$
DECLARE
  v_user RECORD;
  v_total_lessons integer;
  v_current_streak integer;
  v_longest_streak integer;
  v_last_activity date;
  v_total_points integer;
  v_level integer;
BEGIN
  -- For each user who has completed lessons
  FOR v_user IN 
    SELECT DISTINCT user_id 
    FROM user_lesson_progress 
    WHERE completed_at IS NOT NULL
  LOOP
    -- Count total completed lessons
    SELECT COUNT(*) INTO v_total_lessons
    FROM user_lesson_progress
    WHERE user_id = v_user.user_id AND completed_at IS NOT NULL;
    
    -- Get last activity date
    SELECT MAX(DATE(completed_at)) INTO v_last_activity
    FROM user_lesson_progress
    WHERE user_id = v_user.user_id AND completed_at IS NOT NULL;
    
    -- Calculate streaks
    SELECT * INTO v_current_streak, v_longest_streak
    FROM calculate_user_streak_from_history(v_user.user_id);
    
    -- Calculate points (10 per lesson)
    v_total_points := v_total_lessons * 10;
    v_level := calculate_level(v_total_points);
    
    -- Insert or update user_stats
    INSERT INTO user_stats (
      user_id,
      total_lessons_completed,
      current_streak_days,
      longest_streak_days,
      total_points,
      level,
      last_activity_date,
      created_at,
      updated_at
    )
    VALUES (
      v_user.user_id,
      v_total_lessons,
      v_current_streak,
      v_longest_streak,
      v_total_points,
      v_level,
      v_last_activity,
      now(),
      now()
    )
    ON CONFLICT (user_id) DO UPDATE SET
      total_lessons_completed = GREATEST(user_stats.total_lessons_completed, EXCLUDED.total_lessons_completed),
      current_streak_days = EXCLUDED.current_streak_days,
      longest_streak_days = GREATEST(user_stats.longest_streak_days, EXCLUDED.longest_streak_days),
      total_points = GREATEST(user_stats.total_points, EXCLUDED.total_points),
      level = calculate_level(GREATEST(user_stats.total_points, EXCLUDED.total_points)),
      last_activity_date = EXCLUDED.last_activity_date,
      updated_at = now();
    
    -- Check and unlock achievements for this user
    PERFORM check_and_unlock_achievements(v_user.user_id);
    
    RAISE NOTICE 'Migrated user %: % lessons, streak %/%, level %', 
      v_user.user_id, v_total_lessons, v_current_streak, v_longest_streak, v_level;
  END LOOP;
  
  RAISE NOTICE 'Migration complete!';
END;
$$ LANGUAGE plpgsql;

-- Execute migration
DO $$
BEGIN
  RAISE NOTICE 'Starting migration of existing user progress...';
  PERFORM migrate_existing_user_progress();
  RAISE NOTICE 'Migration completed successfully!';
END $$;