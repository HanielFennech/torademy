/*
  # Améliore le trigger de complétion sans récursion
  
  1. Changes
    - Le trigger met à jour les stats
    - Vérifie ET débloque les badges dans la même transaction
    - Pas de trigger sur user_stats qui rappellerait la fonction
    - Évite la boucle infinie
*/

CREATE OR REPLACE FUNCTION update_user_stats_on_lesson_complete()
RETURNS TRIGGER AS $$
DECLARE
  v_user_stats user_stats%ROWTYPE;
  v_today date := CURRENT_DATE;
  v_new_streak integer;
  v_new_points integer;
  v_new_level integer;
  v_achievement RECORD;
  v_already_unlocked boolean;
BEGIN
  -- Get current stats
  SELECT * INTO v_user_stats FROM user_stats WHERE user_id = NEW.user_id;
  
  IF NOT FOUND THEN
    -- Create initial stats
    INSERT INTO user_stats (
      user_id, 
      total_lessons_completed, 
      current_streak_days, 
      last_activity_date,
      total_points,
      level
    )
    VALUES (NEW.user_id, 1, 1, v_today, 10, 1)
    RETURNING * INTO v_user_stats;
  ELSE
    -- Calculate new streak
    IF v_user_stats.last_activity_date = v_today THEN
      v_new_streak := v_user_stats.current_streak_days;
    ELSIF v_user_stats.last_activity_date = v_today - 1 THEN
      v_new_streak := v_user_stats.current_streak_days + 1;
    ELSE
      v_new_streak := 1;
    END IF;
    
    v_new_points := v_user_stats.total_points + 10;
    v_new_level := calculate_level(v_new_points);
    
    -- Update stats WITHOUT triggering another trigger
    UPDATE user_stats
    SET 
      total_lessons_completed = total_lessons_completed + 1,
      current_streak_days = v_new_streak,
      longest_streak_days = GREATEST(longest_streak_days, v_new_streak),
      last_activity_date = v_today,
      total_points = v_new_points,
      level = v_new_level,
      updated_at = now()
    WHERE user_id = NEW.user_id
    RETURNING * INTO v_user_stats;
  END IF;
  
  -- Check and unlock achievements INLINE (not via another trigger)
  FOR v_achievement IN 
    SELECT * FROM achievements 
    WHERE category IN ('study', 'streak', 'milestone')
  LOOP
    -- Check if already unlocked
    SELECT EXISTS(
      SELECT 1 FROM user_achievements 
      WHERE user_id = NEW.user_id 
      AND achievement_type = v_achievement.key
    ) INTO v_already_unlocked;
    
    -- If not unlocked, check if conditions are met
    IF NOT v_already_unlocked THEN
      IF (v_achievement.category = 'study' AND v_user_stats.total_lessons_completed >= v_achievement.requirement_value) OR
         (v_achievement.category = 'streak' AND v_user_stats.current_streak_days >= v_achievement.requirement_value) OR
         (v_achievement.category = 'milestone' AND v_achievement.key LIKE 'level_%' AND v_user_stats.level >= v_achievement.requirement_value) THEN
        
        -- Unlock the achievement
        INSERT INTO user_achievements (user_id, achievement_type, achievement_data, earned_at)
        VALUES (
          NEW.user_id,
          v_achievement.key,
          jsonb_build_object(
            'name', v_achievement.name,
            'description', v_achievement.description,
            'icon', v_achievement.icon,
            'points', v_achievement.points,
            'progress', CASE 
              WHEN v_achievement.category = 'study' THEN v_user_stats.total_lessons_completed
              WHEN v_achievement.category = 'streak' THEN v_user_stats.current_streak_days
              ELSE v_user_stats.level
            END
          ),
          now()
        );
        
        -- Add achievement points WITHOUT triggering update
        UPDATE user_stats 
        SET 
          total_points = total_points + v_achievement.points,
          level = calculate_level(total_points + v_achievement.points),
          updated_at = now()
        WHERE user_id = NEW.user_id;
      END IF;
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Ensure trigger exists and is correct
DROP TRIGGER IF EXISTS trigger_update_stats_on_lesson ON user_lesson_progress;
CREATE TRIGGER trigger_update_stats_on_lesson
  AFTER INSERT ON user_lesson_progress
  FOR EACH ROW
  WHEN (NEW.completed_at IS NOT NULL)
  EXECUTE FUNCTION update_user_stats_on_lesson_complete();