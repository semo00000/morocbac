/**
 * Supabase Service: Lessons
 * Server-side queries for lessons and lesson content
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

export type SubjectId = 'math' | 'physics' | 'chemistry' | 'svt';

export interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number;
    difficulty: 'Facile' | 'Intermédiaire' | 'Avancé';
    order_index: number;
    is_premium: boolean;
    pdf_count?: number;
    content_types?: string[];
}

export interface LessonSection {
    id: number;
    type: 'theory' | 'exercise';
    title: string;
    content?: string;
    problem?: string;
    hints?: string[];
    solution?: string;
    order_index: number;
}

export interface LessonWithSections extends Lesson {
    sections: LessonSection[];
}

// Map frontend subject IDs to database subject patterns
const SUBJECT_PATTERNS: Record<SubjectId, string> = {
    math: 'math',
    physics: 'phys',
    chemistry: 'chim',
    svt: 'svt',
};

/**
 * Get all lessons for a subject
 * Uses pdf_content table grouped by topic_name
 */
export async function getLessons(
    supabase: SupabaseClient<Database>,
    subjectId: SubjectId,
    grade: string = '2Bac'
): Promise<Lesson[]> {
    const subjectPattern = SUBJECT_PATTERNS[subjectId];

    const { data, error } = await supabase
        .from('pdf_content')
        .select('id, topic_name, subject, content_type, grade, page_count')
        .eq('grade', grade)
        .ilike('subject', `%${subjectPattern}%`)
        .order('topic_name', { ascending: true });

    if (error) {
        console.error('Error fetching lessons:', error);
        return [];
    }

    // Group PDFs by topic_name to create "lessons"
    const topicsMap: Record<string, Lesson> = {};

    (data || []).forEach((pdf, index) => {
        const topicKey = pdf.topic_name || `topic-${index}`;

        if (!topicsMap[topicKey]) {
            topicsMap[topicKey] = {
                id: pdf.id,
                title: pdf.topic_name || 'Contenu du cours',
                description: `${pdf.content_type === 'cours' ? 'Cours' : pdf.content_type === 'exercices' ? 'Exercices' : 'Résumé'} - ${pdf.subject}`,
                duration: Math.ceil((pdf.page_count || 1) * 5),
                difficulty: (pdf.page_count || 0) > 20 ? 'Avancé' : (pdf.page_count || 0) > 10 ? 'Intermédiaire' : 'Facile',
                order_index: index,
                is_premium: false,
                pdf_count: 1,
                content_types: [pdf.content_type],
            };
        } else {
            topicsMap[topicKey].pdf_count = (topicsMap[topicKey].pdf_count || 0) + 1;
            if (!topicsMap[topicKey].content_types?.includes(pdf.content_type)) {
                topicsMap[topicKey].content_types?.push(pdf.content_type);
            }
        }
    });

    // Convert to array and enhance descriptions
    return Object.values(topicsMap).map((topic) => ({
        ...topic,
        description: `${topic.pdf_count} document${(topic.pdf_count || 0) > 1 ? 's' : ''} • ${topic.content_types?.join(', ') || ''}`,
    }));
}

/**
 * Get a single lesson by ID with its sections
 */
export async function getLessonById(
    supabase: SupabaseClient<Database>,
    lessonId: string
): Promise<LessonWithSections | null> {
    // First, get the PDF content info
    const { data: pdfData, error: pdfError } = await supabase
        .from('pdf_content')
        .select('id, topic_name, subject, content_type, grade, page_count, raw_text')
        .eq('id', lessonId)
        .single();

    if (pdfError || !pdfData) {
        console.error('Error fetching lesson:', pdfError);
        return null;
    }

    // Get related extracted topics for sections
    const { data: topicData } = await supabase
        .from('extracted_topics')
        .select('id, topic_name, key_concepts, summary, difficulty_level, formulas')
        .eq('pdf_content_id', lessonId);

    // Build sections from extracted topics or raw content
    const sections: LessonSection[] = [];

    if (topicData && topicData.length > 0) {
        topicData.forEach((topic, index) => {
            // Add summary as theory section
            if (topic.summary) {
                sections.push({
                    id: index * 2 + 1,
                    type: 'theory',
                    title: topic.topic_name || 'Résumé',
                    content: topic.summary,
                    order_index: index * 2,
                });
            }

            // Add formulas if available
            if (topic.formulas) {
                sections.push({
                    id: index * 2 + 2,
                    type: 'theory',
                    title: 'Formules clés',
                    content: JSON.stringify(topic.formulas, null, 2),
                    order_index: index * 2 + 1,
                });
            }
        });
    } else if (pdfData.raw_text) {
        // Fallback to raw text if no extracted topics
        sections.push({
            id: 1,
            type: 'theory',
            title: pdfData.topic_name || 'Contenu',
            content: pdfData.raw_text.substring(0, 5000), // Limit content size
            order_index: 0,
        });
    }

    return {
        id: pdfData.id,
        title: pdfData.topic_name || 'Leçon',
        description: `${pdfData.content_type} - ${pdfData.subject}`,
        duration: Math.ceil((pdfData.page_count || 1) * 5),
        difficulty: (pdfData.page_count || 0) > 20 ? 'Avancé' : (pdfData.page_count || 0) > 10 ? 'Intermédiaire' : 'Facile',
        order_index: 0,
        is_premium: false,
        sections,
    };
}

/**
 * Get lesson sections only
 */
export async function getLessonSections(
    supabase: SupabaseClient<Database>,
    lessonId: string
): Promise<LessonSection[]> {
    const lesson = await getLessonById(supabase, lessonId);
    return lesson?.sections || [];
}

/**
 * Check if a lesson exists
 */
export async function lessonExists(
    supabase: SupabaseClient<Database>,
    lessonId: string
): Promise<boolean> {
    const { data, error } = await supabase
        .from('pdf_content')
        .select('id')
        .eq('id', lessonId)
        .single();

    return !error && !!data;
}
