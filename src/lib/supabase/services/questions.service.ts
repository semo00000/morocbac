/**
 * Supabase Service: Questions
 * Server-side queries for quiz questions
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import type { SubjectId } from './lessons.service';

export interface Question {
    id: number;
    subject: SubjectId;
    topic: string;
    question: string;
    options: string[];
    correct: number;
    difficulty: 'Facile' | 'Moyen' | 'Difficile';
    explanation?: string;
}

export interface QuestionFilters {
    subjectId?: SubjectId;
    limit?: number;
    difficulty?: 'Facile' | 'Intermédiaire' | 'Avancé';
}

// Map frontend subject IDs to database subject patterns
const SUBJECT_PATTERNS: Record<SubjectId, string> = {
    math: 'math',
    physics: 'phys',
    chemistry: 'chim',
    svt: 'svt',
};

/**
 * Get questions with optional filtering
 */
export async function getQuestions(
    supabase: SupabaseClient<Database>,
    filters: QuestionFilters = {}
): Promise<Question[]> {
    const { subjectId, limit = 10, difficulty } = filters;

    // Build query with join to pdf_content
    let query = supabase
        .from('generated_questions')
        .select(`
            id,
            question_text,
            question_type,
            options,
            correct_answer,
            solution_steps,
            difficulty,
            points,
            pdf_content:pdf_content_id (
                grade,
                subject,
                topic_name
            )
        `)
        .eq('question_type', 'mcq')
        .limit(limit);

    // Filter by difficulty if provided
    if (difficulty) {
        query = query.eq('difficulty', difficulty);
    }

    // Filter by subject if provided
    if (subjectId) {
        const dbSubject = SUBJECT_PATTERNS[subjectId];

        // Get PDFs matching the subject first
        const { data: subjectPdfs } = await supabase
            .from('pdf_content')
            .select('id')
            .ilike('subject', `%${dbSubject}%`);

        if (subjectPdfs && subjectPdfs.length > 0) {
            query = query.in('pdf_content_id', subjectPdfs.map(p => p.id));
        }
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching questions:', error);
        return [];
    }

    // Format questions for frontend
    return (data || []).map((q, index) => {
        // Parse options
        let parsedOptions: string[] = [];
        if (q.options) {
            if (typeof q.options === 'string') {
                try {
                    parsedOptions = JSON.parse(q.options);
                } catch {
                    parsedOptions = [q.options];
                }
            } else if (Array.isArray(q.options)) {
                parsedOptions = q.options as string[];
            }
        }

        // Find correct answer index
        let correctIndex = 0;
        if (q.correct_answer && parsedOptions.length > 0) {
            const idx = parsedOptions.findIndex(
                opt => opt.toLowerCase().trim() === String(q.correct_answer).toLowerCase().trim()
            );
            if (idx >= 0) correctIndex = idx;
        }

        // Get pdf_content data (handle array or object)
        const pdfContent = Array.isArray(q.pdf_content) ? q.pdf_content[0] : q.pdf_content;
        const pdfSubject = (pdfContent as { subject?: string })?.subject || '';

        // Determine subject from pdf content
        const subject: SubjectId = pdfSubject.includes('math') ? 'math' :
            pdfSubject.includes('phys') ? 'physics' :
                pdfSubject.includes('chim') ? 'chemistry' : 'svt';

        // Map difficulty
        const difficultyMap: Record<string, 'Facile' | 'Moyen' | 'Difficile'> = {
            'Facile': 'Facile',
            'Intermédiaire': 'Moyen',
            'Avancé': 'Difficile',
        };

        return {
            id: index + 1,
            subject,
            difficulty: difficultyMap[q.difficulty || 'Intermédiaire'] || 'Moyen',
            question: q.question_text,
            options: parsedOptions.length >= 2 ? parsedOptions : ['A', 'B', 'C', 'D'],
            correct: correctIndex,
            explanation: q.solution_steps ? String(q.solution_steps) : undefined,
            topic: (pdfContent as { topic_name?: string })?.topic_name || 'Quiz',
        };
    });
}

/**
 * Get a single question by ID
 */
export async function getQuestionById(
    supabase: SupabaseClient<Database>,
    id: number
): Promise<Question | null> {
    const questions = await getQuestions(supabase, { limit: 100 });
    return questions.find(q => q.id === id) || null;
}

/**
 * Get random questions for a practice quiz
 */
export async function getPracticeQuestions(
    supabase: SupabaseClient<Database>,
    subjectId: SubjectId,
    count: number = 10
): Promise<Question[]> {
    // Get more questions than needed, then shuffle
    const questions = await getQuestions(supabase, {
        subjectId,
        limit: count * 2,
    });

    // Shuffle and take required count
    const shuffled = questions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}
