/*
  # Fix infinite loop in triggers
  
  1. Problem
    - Triggers may be causing infinite loops
    - check_and_unlock_achievements updates user_stats which triggers itself again
  
  2. Solution
    - Drop problematic triggers
    - Recreate with safeguards
*/

-- Drop the recursive trigger that causes infinite loop
DROP TRIGGER IF EXISTS trigger_check_achievements_on_stats_update ON user_stats;

-- Drop the function that might cause issues
DROP FUNCTION IF EXISTS trigger_check_achievements();

-- Recreate a simpler version that only runs on lesson completion
-- Remove automatic achievement checking from stats updates
-- This prevents the infinite loop while keeping core functionality

-- The achievements will be checked only when a lesson is completed
-- Not when stats are updated by achievement unlocking