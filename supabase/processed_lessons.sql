-- ============================================
-- PROCESSED LESSONS SCHEMA
-- AI-generated structured lesson content
-- ============================================

-- Processed lessons (AI-generated from raw PDF content)
CREATE TABLE IF NOT EXISTS processed_lessons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    pdf_content_id UUID REFERENCES pdf_content(id) ON DELETE CASCADE,
    topic_id UUID REFERENCES extracted_topics(id) ON DELETE SET NULL,
    
    -- Metadata
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    grade TEXT NOT NULL CHECK (grade IN ('1Bac', '2Bac')),
    difficulty TEXT CHECK (difficulty IN ('Facile', 'Intermédiaire', 'Avancé')),
    estimated_time_minutes INT DEFAULT 30,
    
    -- AI-generated structured content
    introduction TEXT,                    -- Clean intro paragraph
    objectives JSONB DEFAULT '[]',        -- ["Objectif 1", "Objectif 2"]
    sections JSONB DEFAULT '[]',          -- [{title, content, type: 'theory'|'example'|'exercise'}]
    key_formulas JSONB DEFAULT '[]',      -- [{formula, explanation, latex}]
    examples JSONB DEFAULT '[]',          -- [{problem, solution, steps}]
    summary TEXT,                         -- Key takeaways paragraph
    
    -- Tracking
    view_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add index for fast lookups
CREATE INDEX IF NOT EXISTS idx_processed_lessons_subject ON processed_lessons(subject, grade);
CREATE INDEX IF NOT EXISTS idx_processed_lessons_topic ON processed_lessons(topic_id);
CREATE INDEX IF NOT EXISTS idx_processed_lessons_pdf ON processed_lessons(pdf_content_id);

-- Enable RLS
ALTER TABLE processed_lessons ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Processed lessons are public" ON processed_lessons FOR SELECT USING (true);

-- ============================================
-- UPDATE pdf_content to track processing
-- ============================================
ALTER TABLE pdf_content ADD COLUMN IF NOT EXISTS lesson_generated BOOLEAN DEFAULT FALSE;
ALTER TABLE pdf_content ADD COLUMN IF NOT EXISTS questions_generated BOOLEAN DEFAULT FALSE;
ALTER TABLE pdf_content ADD COLUMN IF NOT EXISTS flashcards_generated BOOLEAN DEFAULT FALSE;
