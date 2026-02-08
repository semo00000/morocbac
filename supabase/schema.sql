-- MorocBac Database Schema
-- Run this in Supabase SQL Editor

-- ============================================
-- LESSONS & CONTENT
-- ============================================

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL CHECK (subject_id IN ('math', 'physics', 'chemistry', 'svt')),
  title TEXT NOT NULL,
  description TEXT,
  duration INT DEFAULT 30,
  difficulty TEXT CHECK (difficulty IN ('Facile', 'Intermédiaire', 'Avancé')),
  order_index INT DEFAULT 0,
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_sections (
  id SERIAL PRIMARY KEY,
  lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('theory', 'exercise')),
  title TEXT NOT NULL,
  content TEXT, -- For theory: markdown content
  problem TEXT, -- For exercises
  hints JSONB DEFAULT '[]',
  solution TEXT,
  order_index INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  subject_id TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question TEXT NOT NULL,
  options JSONB NOT NULL, -- ["option1", "option2", ...]
  correct_index INT NOT NULL,
  explanation TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USER PROGRESS
-- ============================================

CREATE TABLE IF NOT EXISTS user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  xp INT DEFAULT 0,
  streak INT DEFAULT 0,
  last_study_date DATE,
  lessons_completed INT DEFAULT 0,
  problems_solved INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subject_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id TEXT NOT NULL,
  lessons_completed INT DEFAULT 0,
  problems_solved INT DEFAULT 0,
  mastery_score INT DEFAULT 0,
  UNIQUE(user_id, subject_id)
);

CREATE TABLE IF NOT EXISTS completed_lessons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id TEXT REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  xp_earned INT DEFAULT 0,
  UNIQUE(user_id, lesson_id)
);

-- ============================================
-- ACHIEVEMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  xp_reward INT DEFAULT 50,
  category TEXT CHECK (category IN ('progress', 'streak', 'mastery', 'special')),
  requirement JSONB NOT NULL -- {"type": "xp", "value": 1000} or {"type": "streak", "value": 7}
);

CREATE TABLE IF NOT EXISTS user_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id TEXT REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- ============================================
-- LEADERBOARD
-- ============================================

CREATE TABLE IF NOT EXISTS leaderboard_cache (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT,
  avatar TEXT DEFAULT '👨‍🎓',
  xp INT DEFAULT 0,
  streak INT DEFAULT 0,
  rank INT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SEED: ACHIEVEMENTS
-- ============================================

INSERT INTO achievements (id, title, description, icon, xp_reward, category, requirement) VALUES
  ('first_lesson', 'Première Leçon', 'Termine ta première leçon', '📖', 50, 'progress', '{"type": "lessons_completed", "value": 1}'),
  ('lessons_5', 'Étudiant Motivé', 'Termine 5 leçons', '📚', 100, 'progress', '{"type": "lessons_completed", "value": 5}'),
  ('lessons_25', 'Érudit', 'Termine 25 leçons', '🎓', 500, 'progress', '{"type": "lessons_completed", "value": 25}'),
  ('streak_3', 'Bon Début', 'Étudie 3 jours de suite', '🔥', 50, 'streak', '{"type": "streak", "value": 3}'),
  ('streak_7', 'Semaine de Feu', 'Étudie 7 jours de suite', '💪', 150, 'streak', '{"type": "streak", "value": 7}'),
  ('streak_30', 'Mois Parfait', 'Étudie 30 jours de suite', '💎', 1000, 'streak', '{"type": "streak", "value": 30}'),
  ('xp_500', 'Débutant Prometteur', 'Gagne 500 XP', '⭐', 50, 'progress', '{"type": "xp", "value": 500}'),
  ('xp_2500', 'Étoile Montante', 'Gagne 2500 XP', '🌟', 200, 'progress', '{"type": "xp", "value": 2500}'),
  ('xp_10000', 'Maître du Savoir', 'Gagne 10000 XP', '🏆', 500, 'progress', '{"type": "xp", "value": 10000}'),
  ('quiz_perfect', 'Sans Faute', 'Obtiens 100% à un quiz', '✨', 100, 'special', '{"type": "quiz_perfect", "value": 1}'),
  ('night_owl', 'Hibou Nocturne', 'Étudie après minuit', '🦉', 50, 'special', '{"type": "study_hour", "min": 0, "max": 5}'),
  ('early_bird', 'Lève-tôt', 'Étudie avant 7h du matin', '🌅', 50, 'special', '{"type": "study_hour", "min": 5, "max": 7}'),
  ('all_subjects', 'Polyvalent', 'Termine une leçon de chaque matière', '🎯', 200, 'mastery', '{"type": "all_subjects", "value": 1}'),
  ('math_master', 'As des Maths', 'Atteins 80% de maîtrise en Maths', '🧮', 500, 'mastery', '{"type": "subject_mastery", "subject": "math", "value": 80}'),
  ('physics_master', 'Einstein Junior', 'Atteins 80% de maîtrise en Physique', '⚡', 500, 'mastery', '{"type": "subject_mastery", "subject": "physics", "value": 80}')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE subject_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE completed_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_cache ENABLE ROW LEVEL SECURITY;

-- Users can only see/modify their own data
CREATE POLICY "Users can view own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own progress" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own subject progress" ON subject_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own subject progress" ON subject_progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own completed lessons" ON completed_lessons FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own completed lessons" ON completed_lessons FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Leaderboard is public read
CREATE POLICY "Leaderboard is public" ON leaderboard_cache FOR SELECT USING (true);
CREATE POLICY "Users can update own leaderboard entry" ON leaderboard_cache FOR ALL USING (auth.uid() = user_id);

-- Lessons and achievements are public read
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lessons are public" ON lessons FOR SELECT USING (true);
CREATE POLICY "Sections are public" ON lesson_sections FOR SELECT USING (true);
CREATE POLICY "Questions are public" ON questions FOR SELECT USING (true);
CREATE POLICY "Achievements are public" ON achievements FOR SELECT USING (true);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Update leaderboard cache
CREATE OR REPLACE FUNCTION update_leaderboard_rank()
RETURNS TRIGGER AS $$
BEGIN
  -- Update or insert into leaderboard cache
  INSERT INTO leaderboard_cache (user_id, xp, streak, updated_at)
  VALUES (NEW.user_id, NEW.xp, NEW.streak, NOW())
  ON CONFLICT (user_id) 
  DO UPDATE SET xp = NEW.xp, streak = NEW.streak, updated_at = NOW();
  
  -- Recalculate ranks
  WITH ranked AS (
    SELECT user_id, ROW_NUMBER() OVER (ORDER BY xp DESC) as new_rank
    FROM leaderboard_cache
  )
  UPDATE leaderboard_cache lc
  SET rank = ranked.new_rank
  FROM ranked
  WHERE lc.user_id = ranked.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_progress_update
AFTER INSERT OR UPDATE ON user_progress
FOR EACH ROW EXECUTE FUNCTION update_leaderboard_rank();

-- Auto-create user progress on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_progress (user_id, xp, streak)
  VALUES (NEW.id, 0, 0);
  
  INSERT INTO leaderboard_cache (user_id, display_name, xp, streak, rank)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'name', 0, 0, 9999);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();
