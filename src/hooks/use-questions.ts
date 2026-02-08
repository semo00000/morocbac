'use client';

/**
 * React Query Hooks: Questions
 * Client-side data fetching with caching for quiz questions
 */

import { useQuery } from '@tanstack/react-query';
import type { SubjectId } from '@/lib/supabase/services';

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

interface QuestionsFilters {
    subjectId?: SubjectId;
    limit?: number;
}

/**
 * Fetch questions from API
 */
async function fetchQuestions(filters: QuestionsFilters): Promise<Question[]> {
    const params = new URLSearchParams();
    if (filters.subjectId) params.set('subject', filters.subjectId);
    if (filters.limit) params.set('limit', String(filters.limit));

    const url = `/api/questions${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error('Failed to fetch questions');
    }

    const data = await response.json();
    return data.questions || [];
}

/**
 * Hook: Get questions with optional filtering
 */
export function useQuestions(options: QuestionsFilters = {}) {
    const { subjectId, limit = 10 } = options;

    return useQuery({
        queryKey: ['questions', subjectId, limit],
        queryFn: () => fetchQuestions({ subjectId, limit }),
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
}

/**
 * Hook: Get questions for a practice quiz session
 * Fetches a set number of random questions for a subject
 */
export function usePracticeQuiz(subjectId: SubjectId, count: number = 10) {
    return useQuery({
        queryKey: ['practice-quiz', subjectId, count],
        queryFn: () => fetchQuestions({ subjectId, limit: count }),
        staleTime: 0, // Always get fresh questions for new quiz
        refetchOnMount: 'always',
    });
}
