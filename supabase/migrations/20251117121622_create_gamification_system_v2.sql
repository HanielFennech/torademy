/*
  # Gamification System - Using Existing Structure
  
  1. New Tables
    - achievements (catalog of all achievements)
    - user_stats (user statistics and progress)
  
  2. Modified Tables
    - user_achievements (already exists, we'll use it as-is)
  
  3. Security
    - Enable RLS on new tables
    - Create policies for access control
*/

-- Create achievements catalog table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  icon text DEFAULT '🏆',
  category text NOT NULL CHECK (category IN ('study', 'streak', 'social', 'milestone')),
  requirement_value integer NOT NULL DEFAULT 1,
  points integer NOT NULL DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

-- Create user_stats table
CREATE TABLE IF NOT EXISTS user_stats (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_lessons_completed integer DEFAULT 0,
  total_study_time_minutes integer DEFAULT 0,
  current_streak_days integer DEFAULT 0,
  longest_streak_days integer DEFAULT 0,
  total_points integer DEFAULT 0,
  level integer DEFAULT 1,
  books_completed integer DEFAULT 0,
  study_groups_joined integer DEFAULT 0,
  last_activity_date date,
  updated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_achievements_key ON achievements(key);
CREATE INDEX IF NOT EXISTS idx_achievements_category ON achievements(category);
CREATE INDEX IF NOT EXISTS idx_user_stats_level ON user_stats(level DESC);
CREATE INDEX IF NOT EXISTS idx_user_stats_total_points ON user_stats(total_points DESC);

-- Enable RLS
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

-- Policies for achievements
CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (true);

-- Policies for user_stats
CREATE POLICY "Users can view their own stats"
  ON user_stats FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can view others stats for leaderboard"
  ON user_stats FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own stats"
  ON user_stats FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own stats"
  ON user_stats FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Insert default achievements
INSERT INTO achievements (key, name, description, icon, category, requirement_value, points)
VALUES 
  ('first_lesson', 'Premiers Pas', 'Complétez votre premier cours', '🎓', 'study', 1, 10),
  ('lessons_10', 'Étudiant Dévoué', 'Complétez 10 cours', '📚', 'study', 10, 50),
  ('lessons_50', 'Guerrier de l''Étude', 'Complétez 50 cours', '⚔️', 'study', 50, 200),
  ('lessons_100', 'Maître de l''Étude', 'Complétez 100 cours', '👑', 'study', 100, 500),
  ('lessons_500', 'Légende Torah', 'Complétez 500 cours', '🌟', 'study', 500, 2000),
  ('streak_3', 'Momentum', 'Étudiez 3 jours d''affilée', '🔥', 'streak', 3, 30),
  ('streak_7', 'Semaine Parfaite', 'Étudiez 7 jours d''affilée', '💪', 'streak', 7, 100),
  ('streak_30', 'Mois Complet', 'Étudiez 30 jours d''affilée', '🏆', 'streak', 30, 300),
  ('streak_100', 'Détermination Absolue', 'Étudiez 100 jours d''affilée', '💎', 'streak', 100, 1000),
  ('book_first', 'Premier Livre', 'Terminez votre premier livre', '📖', 'milestone', 1, 100),
  ('books_5', 'Bibliothèque Personnelle', 'Terminez 5 livres', '📚', 'milestone', 5, 500),
  ('books_10', 'Érudit', 'Terminez 10 livres', '🎓', 'milestone', 10, 1000),
  ('group_join', 'Esprit d''Équipe', 'Rejoignez votre premier groupe d''étude', '👥', 'social', 1, 50),
  ('group_lessons_10', 'Contributeur Actif', 'Complétez 10 cours en groupe', '🤝', 'social', 10, 100),
  ('level_5', 'Niveau 5', 'Atteignez le niveau 5', '🌟', 'milestone', 5, 50),
  ('level_10', 'Niveau 10', 'Atteignez le niveau 10', '⭐', 'milestone', 10, 100),
  ('level_20', 'Niveau 20', 'Atteignez le niveau 20', '✨', 'milestone', 20, 200)
ON CONFLICT (key) DO NOTHING;

-- Function to calculate level from total points
CREATE OR REPLACE FUNCTION calculate_level(points integer)
RETURNS integer AS $$
BEGIN
  RETURN FLOOR(SQRT(points / 100.0)) + 1;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to update user stats when lesson is completed
CREATE OR REPLACE FUNCTION update_user_stats_on_lesson_complete()
RETURNS TRIGGER AS $$
DECLARE
  v_user_stats user_stats%ROWTYPE;
  v_today date := CURRENT_DATE;
  v_new_streak integer;
BEGIN
  SELECT * INTO v_user_stats FROM user_stats WHERE user_id = NEW.user_id;
  
  IF NOT FOUND THEN
    INSERT INTO user_stats (user_id, total_lessons_completed, current_streak_days, last_activity_date)
    VALUES (NEW.user_id, 1, 1, v_today);
  ELSE
    IF v_user_stats.last_activity_date = v_today THEN
      v_new_streak := v_user_stats.current_streak_days;
    ELSIF v_user_stats.last_activity_date = v_today - 1 THEN
      v_new_streak := v_user_stats.current_streak_days + 1;
    ELSE
      v_new_streak := 1;
    END IF;
    
    UPDATE user_stats
    SET 
      total_lessons_completed = total_lessons_completed + 1,
      current_streak_days = v_new_streak,
      longest_streak_days = GREATEST(longest_streak_days, v_new_streak),
      last_activity_date = v_today,
      total_points = total_points + 10,
      level = calculate_level(total_points + 10),
      updated_at = now()
    WHERE user_id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update stats when lesson is completed
DROP TRIGGER IF EXISTS trigger_update_stats_on_lesson ON user_lesson_progress;
CREATE TRIGGER trigger_update_stats_on_lesson
  AFTER INSERT ON user_lesson_progress
  FOR EACH ROW
  WHEN (NEW.completed_at IS NOT NULL)
  EXECUTE FUNCTION update_user_stats_on_lesson_complete();

-- Function to check and unlock achievements (using existing user_achievements structure)
CREATE OR REPLACE FUNCTION check_and_unlock_achievements(p_user_id uuid)
RETURNS void AS $$
DECLARE
  v_stats user_stats%ROWTYPE;
  v_achievement RECORD;
  v_already_unlocked boolean;
BEGIN
  SELECT * INTO v_stats FROM user_stats WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    RETURN;
  END IF;
  
  FOR v_achievement IN 
    SELECT * FROM achievements WHERE category IN ('study', 'streak')
  LOOP
    SELECT EXISTS(
      SELECT 1 FROM user_achievements 
      WHERE user_id = p_user_id 
      AND achievement_type = v_achievement.key
    ) INTO v_already_unlocked;
    
    IF NOT v_already_unlocked THEN
      IF (v_achievement.category = 'study' AND v_stats.total_lessons_completed >= v_achievement.requirement_value) OR
         (v_achievement.category = 'streak' AND v_stats.current_streak_days >= v_achievement.requirement_value) THEN
        
        INSERT INTO user_achievements (user_id, achievement_type, achievement_data, earned_at)
        VALUES (
          p_user_id, 
          v_achievement.key,
          jsonb_build_object(
            'name', v_achievement.name,
            'description', v_achievement.description,
            'icon', v_achievement.icon,
            'points', v_achievement.points,
            'progress', CASE 
              WHEN v_achievement.category = 'study' THEN v_stats.total_lessons_completed
              ELSE v_stats.current_streak_days
            END
          ),
          now()
        );
        
        UPDATE user_stats 
        SET total_points = total_points + v_achievement.points,
            level = calculate_level(total_points + v_achievement.points)
        WHERE user_id = p_user_id;
      END IF;
    END IF;
  END LOOP;
  
  FOR v_achievement IN 
    SELECT * FROM achievements WHERE category = 'milestone' AND key LIKE 'level_%'
  LOOP
    SELECT EXISTS(
      SELECT 1 FROM user_achievements 
      WHERE user_id = p_user_id 
      AND achievement_type = v_achievement.key
    ) INTO v_already_unlocked;
    
    IF NOT v_already_unlocked AND v_stats.level >= v_achievement.requirement_value THEN
      INSERT INTO user_achievements (user_id, achievement_type, achievement_data, earned_at)
      VALUES (
        p_user_id,
        v_achievement.key,
        jsonb_build_object(
          'name', v_achievement.name,
          'description', v_achievement.description,
          'icon', v_achievement.icon,
          'points', v_achievement.points,
          'progress', v_stats.level
        ),
        now()
      );
      
      UPDATE user_stats 
      SET total_points = total_points + v_achievement.points,
          level = calculate_level(total_points + v_achievement.points)
      WHERE user_id = p_user_id;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Trigger to check achievements after stats update
CREATE OR REPLACE FUNCTION trigger_check_achievements()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM check_and_unlock_achievements(NEW.user_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_check_achievements_on_stats_update ON user_stats;
CREATE TRIGGER trigger_check_achievements_on_stats_update
  AFTER INSERT OR UPDATE ON user_stats
  FOR EACH ROW
  EXECUTE FUNCTION trigger_check_achievements();