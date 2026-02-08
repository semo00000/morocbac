-- Additional schema for BOMB features
-- Run this in Supabase SQL Editor AFTER the main schema

-- ============================================
-- MOCK EXAMS
-- ============================================

CREATE TABLE IF NOT EXISTS exams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  year INT, -- e.g., 2024, 2023
  session TEXT CHECK (session IN ('normale', 'rattrapage')),
  duration_minutes INT DEFAULT 120,
  total_points INT DEFAULT 20,
  difficulty TEXT CHECK (difficulty IN ('Facile', 'Intermédiaire', 'Avancé')),
  is_premium BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exam_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  order_index INT DEFAULT 0,
  question_text TEXT NOT NULL,
  question_type TEXT CHECK (question_type IN ('mcq', 'open', 'calculation')),
  points INT DEFAULT 1,
  options JSONB, -- For MCQ: ["option1", "option2", ...]
  correct_answer TEXT,
  solution_steps JSONB, -- Step-by-step solution
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  time_spent_seconds INT,
  score DECIMAL(5,2),
  answers JSONB, -- {questionId: userAnswer}
  status TEXT CHECK (status IN ('in_progress', 'completed', 'abandoned')) DEFAULT 'in_progress'
);

-- ============================================
-- DAILY CHALLENGES
-- ============================================

CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  easy_question_id INT REFERENCES questions(id),
  medium_question_id INT REFERENCES questions(id),
  hard_question_id INT REFERENCES questions(id),
  bonus_xp INT DEFAULT 50,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_daily_challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_date DATE NOT NULL,
  easy_completed BOOLEAN DEFAULT FALSE,
  medium_completed BOOLEAN DEFAULT FALSE,
  hard_completed BOOLEAN DEFAULT FALSE,
  xp_earned INT DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, challenge_date)
);

-- ============================================
-- POMODORO SESSIONS
-- ============================================

CREATE TABLE IF NOT EXISTS pomodoro_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_minutes INT DEFAULT 25,
  break_minutes INT DEFAULT 5,
  completed BOOLEAN DEFAULT FALSE,
  subject_id TEXT,
  xp_earned INT DEFAULT 0
);

-- ============================================
-- FLASHCARDS
-- ============================================

CREATE TABLE IF NOT EXISTS flashcard_decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject_id TEXT,
  description TEXT,
  is_public BOOLEAN DEFAULT FALSE,
  card_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  deck_id UUID REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  image_url TEXT,
  -- Spaced repetition fields
  ease_factor DECIMAL(4,2) DEFAULT 2.5,
  interval_days INT DEFAULT 0,
  repetitions INT DEFAULT 0,
  next_review DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS flashcard_reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  card_id UUID REFERENCES flashcards(id) ON DELETE CASCADE,
  quality INT CHECK (quality >= 0 AND quality <= 5), -- 0-5 rating
  reviewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FRIENDS & SOCIAL
-- ============================================

CREATE TABLE IF NOT EXISTS friendships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  friend_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'accepted', 'blocked')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

CREATE TABLE IF NOT EXISTS study_rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  host_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  max_participants INT DEFAULT 10,
  current_participants INT DEFAULT 0,
  pomodoro_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS study_room_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES study_rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

-- ============================================
-- XP SHOP
-- ============================================

CREATE TABLE IF NOT EXISTS shop_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('avatar', 'theme', 'badge', 'effect')),
  price_xp INT NOT NULL,
  image_url TEXT,
  rarity TEXT CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS user_inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id UUID REFERENCES shop_items(id) ON DELETE CASCADE,
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  is_equipped BOOLEAN DEFAULT FALSE,
  UNIQUE(user_id, item_id)
);

-- ============================================
-- REFERRALS
-- ============================================

CREATE TABLE IF NOT EXISTS referral_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  code TEXT UNIQUE NOT NULL,
  uses_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS referral_uses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code_id UUID REFERENCES referral_codes(id) ON DELETE CASCADE,
  referred_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  xp_awarded_referrer INT DEFAULT 500,
  xp_awarded_referred INT DEFAULT 200,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- STUDY ANALYTICS
-- ============================================

CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INT,
  lessons_viewed INT DEFAULT 0,
  problems_attempted INT DEFAULT 0,
  problems_correct INT DEFAULT 0
);

-- ============================================
-- RLS POLICIES FOR NEW TABLES
-- ============================================

ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE pomodoro_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_room_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referral_uses ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Exams are public" ON exams FOR SELECT USING (true);
CREATE POLICY "Exam questions are public" ON exam_questions FOR SELECT USING (true);
CREATE POLICY "Daily challenges are public" ON daily_challenges FOR SELECT USING (true);
CREATE POLICY "Public decks are visible" ON flashcard_decks FOR SELECT USING (is_public = true OR auth.uid() = user_id);
CREATE POLICY "Public flashcards are visible" ON flashcards FOR SELECT USING (
  EXISTS (SELECT 1 FROM flashcard_decks WHERE id = deck_id AND (is_public = true OR user_id = auth.uid()))
);
CREATE POLICY "Public rooms are visible" ON study_rooms FOR SELECT USING (is_public = true OR host_id = auth.uid());
CREATE POLICY "Shop items are public" ON shop_items FOR SELECT USING (true);

-- User-specific policies
CREATE POLICY "Users can manage own exam attempts" ON exam_attempts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own daily challenges" ON user_daily_challenges FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own pomodoro" ON pomodoro_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own decks" ON flashcard_decks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own flashcards" ON flashcards FOR ALL USING (
  EXISTS (SELECT 1 FROM flashcard_decks WHERE id = deck_id AND user_id = auth.uid())
);
CREATE POLICY "Users can manage own reviews" ON flashcard_reviews FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own friendships" ON friendships FOR ALL USING (auth.uid() = user_id OR auth.uid() = friend_id);
CREATE POLICY "Users can manage own rooms" ON study_rooms FOR ALL USING (auth.uid() = host_id);
CREATE POLICY "Users can join rooms" ON study_room_participants FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own inventory" ON user_inventory FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own referral code" ON referral_codes FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Referral uses visible to code owner" ON referral_uses FOR SELECT USING (
  EXISTS (SELECT 1 FROM referral_codes WHERE id = code_id AND user_id = auth.uid())
);
CREATE POLICY "Users can manage own study sessions" ON study_sessions FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- SEED: SHOP ITEMS
-- ============================================

INSERT INTO shop_items (name, description, category, price_xp, rarity) VALUES
  ('Avatar Étudiant', 'Avatar classique d''étudiant', 'avatar', 100, 'common'),
  ('Avatar Scientifique', 'Avatar avec blouse de labo', 'avatar', 250, 'rare'),
  ('Avatar Einstein', 'Ressemble au génie!', 'avatar', 1000, 'epic'),
  ('Avatar Mathématicien', 'Pour les as des maths', 'avatar', 500, 'rare'),
  ('Thème Nuit', 'Mode sombre élégant', 'theme', 200, 'common'),
  ('Thème Néon', 'Couleurs vibrantes', 'theme', 500, 'rare'),
  ('Thème Maroc', 'Aux couleurs du drapeau', 'theme', 300, 'rare'),
  ('Badge Top 10', 'Tu as été dans le top 10!', 'badge', 1000, 'epic'),
  ('Badge 30 jours', '30 jours de série', 'badge', 500, 'rare'),
  ('Effet Confetti', 'Confetti quand tu termines', 'effect', 750, 'epic'),
  ('Effet Brillant', 'Profil qui brille', 'effect', 400, 'rare')
ON CONFLICT DO NOTHING;
