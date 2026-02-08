-- ============================================
-- MorocBac Database Performance & Features
-- Migration: Add Indexes + Recommendation RPC
-- ============================================

-- ============================================
-- PERFORMANCE INDEXES
-- ============================================

-- Composite index for filtered question queries (difficulty + exam_year)
CREATE INDEX IF NOT EXISTS idx_questions_difficulty_year 
ON generated_questions(difficulty, exam_year);

-- Index for difficulty-based filtering on topics
CREATE INDEX IF NOT EXISTS idx_topics_difficulty 
ON extracted_topics(difficulty_level);

-- Composite index for subject and content type filtering
CREATE INDEX IF NOT EXISTS idx_pdf_content_subject_type 
ON pdf_content(subject, content_type);

-- Index for exam year queries
CREATE INDEX IF NOT EXISTS idx_questions_exam_year 
ON generated_questions(exam_year) 
WHERE exam_year IS NOT NULL;

-- ============================================
-- RECOMMENDED LESSONS RPC FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION get_recommended_lessons(
    p_user_id UUID DEFAULT NULL,
    p_limit INT DEFAULT 10
)
RETURNS TABLE (
    lesson_id TEXT,
    lesson_title TEXT,
    subject_id TEXT,
    difficulty TEXT,
    topic_name TEXT,
    weakness_score NUMERIC,
    recommendation_reason TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- If user_id is provided and user has weak points, return personalized recommendations
    IF p_user_id IS NOT NULL THEN
        RETURN QUERY
        WITH user_weaknesses AS (
            SELECT 
                wp.topic_id,
                et.topic_name,
                et.related_topics,
                et.difficulty_level,
                wp.wrong_count,
                wp.correct_count,
                CASE 
                    WHEN (wp.wrong_count + wp.correct_count) > 0 
                    THEN ROUND((wp.wrong_count::NUMERIC / (wp.wrong_count + wp.correct_count)) * 100, 2)
                    ELSE 0 
                END as weakness_pct
            FROM user_weak_points wp
            JOIN extracted_topics et ON et.id = wp.topic_id
            WHERE wp.user_id = p_user_id
                AND wp.wrong_count > wp.correct_count  -- Only real weak points
            ORDER BY weakness_pct DESC, wp.wrong_count DESC
            LIMIT 5
        ),
        weak_topic_names AS (
            SELECT UNNEST(
                ARRAY_AGG(DISTINCT topic_name) || 
                ARRAY_AGG(DISTINCT UNNEST(related_topics))
            ) as name
            FROM user_weaknesses
        ),
        recommended_pdfs AS (
            SELECT DISTINCT
                pc.id as pdf_id,
                pc.topic_name,
                pc.subject,
                pc.content_type,
                uw.weakness_pct,
                uw.topic_name as weak_topic
            FROM pdf_content pc
            CROSS JOIN user_weaknesses uw
            WHERE pc.content_type = 'cours'  -- Recommend lessons, not exercises
                AND (
                    pc.topic_name = uw.topic_name 
                    OR pc.topic_name = ANY(uw.related_topics)
                )
            ORDER BY uw.weakness_pct DESC
            LIMIT p_limit
        )
        SELECT 
            rp.pdf_id::TEXT,
            rp.topic_name,
            rp.subject,
            'Intermédiaire',  -- Default difficulty
            rp.topic_name,
            rp.weakness_pct,
            'Based on weak point: ' || rp.weak_topic
        FROM recommended_pdfs rp;
        
        -- If query returned results, we're done
        IF FOUND THEN
            RETURN;
        END IF;
    END IF;
    
    -- Fallback: Return general popular lessons (for new users or no weak points)
    RETURN QUERY
    SELECT 
        pc.id::TEXT,
        pc.topic_name,
        pc.subject,
        'Facile',
        pc.topic_name,
        0::NUMERIC,
        'Popular lesson for beginners'
    FROM pdf_content pc
    WHERE pc.content_type = 'cours'
        AND pc.raw_text IS NOT NULL
        AND LENGTH(pc.raw_text) > 500  -- Ensure quality content
    ORDER BY pc.page_count DESC  -- Longer lessons tend to be more comprehensive
    LIMIT p_limit;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_recommended_lessons(UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_recommended_lessons(UUID, INT) TO anon;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION get_recommended_lessons IS 
'Returns personalized lesson recommendations based on user weak points. 
Falls back to popular lessons if no user_id provided or no weak points found.';

COMMENT ON INDEX idx_questions_difficulty_year IS 
'Optimizes filtered queries by difficulty and exam year';

COMMENT ON INDEX idx_topics_difficulty IS 
'Optimizes topic browsing by difficulty level';

COMMENT ON INDEX idx_pdf_content_subject_type IS 
'Optimizes subject and content type filtering';
