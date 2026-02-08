-- ============================================
-- CONTENT EXTRACTION SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================

-- Raw extracted PDF content
CREATE TABLE IF NOT EXISTS pdf_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  file_path TEXT NOT NULL UNIQUE,
  grade TEXT NOT NULL CHECK (grade IN ('1Bac', '2Bac')),
  subject TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('cours', 'exercices', 'resume', 'other')),
  topic_name TEXT,
  raw_text TEXT,
  page_count INT DEFAULT 1,
  file_size_bytes INT,
  language TEXT DEFAULT 'fr',
  extracted_at TIMESTAMPTZ DEFAULT NOW(),
  processed BOOLEAN DEFAULT FALSE
);

-- Processed topics with AI metadata
CREATE TABLE IF NOT EXISTS extracted_topics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pdf_content_id UUID REFERENCES pdf_content(id) ON DELETE CASCADE,
  topic_name TEXT NOT NULL,
  key_concepts JSONB, -- ["concept1", "concept2", ...]
  summary TEXT,
  difficulty_level TEXT CHECK (difficulty_level IN ('Facile', 'Intermédiaire', 'Avancé')),
  related_topics TEXT[], -- Related topic names for recommendations
  formulas JSONB, -- Key formulas extracted
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI-generated questions from exercices
CREATE TABLE IF NOT EXISTS generated_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pdf_content_id UUID REFERENCES pdf_content(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES extracted_topics(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('mcq', 'open', 'calculation')),
  options JSONB, -- For MCQ: ["option1", "option2", ...]
  correct_answer TEXT,
  solution_steps JSONB, -- Step-by-step solution for calc problems
  difficulty TEXT CHECK (difficulty IN ('Facile', 'Intermédiaire', 'Avancé')),
  points INT DEFAULT 1,
  exam_year INT, -- If from a past exam
  source_page INT, -- Page in PDF where this was found
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Flashcards from résumés (auto-generated)
CREATE TABLE IF NOT EXISTS generated_flashcards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pdf_content_id UUID REFERENCES pdf_content(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES extracted_topics(id) ON DELETE SET NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('Facile', 'Intermédiaire', 'Avancé')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User weak points tracking (links to generated questions)
CREATE TABLE IF NOT EXISTS user_weak_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES extracted_topics(id) ON DELETE CASCADE,
  wrong_count INT DEFAULT 0,
  correct_count INT DEFAULT 0,
  last_attempted TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_pdf_content_grade_subject ON pdf_content(grade, subject);
CREATE INDEX IF NOT EXISTS idx_pdf_content_topic ON pdf_content(topic_name);
CREATE INDEX IF NOT EXISTS idx_pdf_content_type ON pdf_content(content_type);
CREATE INDEX IF NOT EXISTS idx_generated_questions_topic ON generated_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_generated_questions_difficulty ON generated_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_user_weak_points_user ON user_weak_points(user_id);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE pdf_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE extracted_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_weak_points ENABLE ROW LEVEL SECURITY;

-- Public read access for content
CREATE POLICY "PDF content is public" ON pdf_content FOR SELECT USING (true);
CREATE POLICY "Topics are public" ON extracted_topics FOR SELECT USING (true);
CREATE POLICY "Questions are public" ON generated_questions FOR SELECT USING (true);
CREATE POLICY "Flashcards are public" ON generated_flashcards FOR SELECT USING (true);

-- User-specific weak points
CREATE POLICY "Users manage own weak points" ON user_weak_points FOR ALL USING (auth.uid() = user_id);
