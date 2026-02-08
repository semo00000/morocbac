'use client';

/**
 * React Query Hooks: Lessons
 * Client-side data fetching with caching for lessons
 */

import { useQuery } from '@tanstack/react-query';
import type { SubjectId } from '@/lib/supabase/services';

export interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number;
    difficulty: 'Facile' | 'Intermédiaire' | 'Avancé';
    order_index: number;
    is_premium: boolean;
    unlocked?: boolean;
    completed?: boolean;
    progress?: number;
}

export interface LessonSection {
    id: number;
    type: 'theory' | 'exercise';
    title: string;
    content?: string;
    problem?: string;
    hints?: string[];
    solution?: string;
    completed?: boolean;
}

export interface LessonContent {
    title: string;
    sections: LessonSection[];
}

/**
 * Fetch lessons for a subject
 */
async function fetchLessons(subjectId: SubjectId): Promise<Lesson[]> {
    const response = await fetch(`/api/lessons?subject=${subjectId}`);
    if (!response.ok) {
        throw new Error('Failed to fetch lessons');
    }
    const data = await response.json();

    // Transform API response to match Lesson interface
    return (data.lessons || []).map((l: {
        id: string;
        title: string;
        description: string;
        duration: number;
        difficulty: string;
        order_index: number;
        is_premium: boolean;
    }) => ({
        id: l.id,
        title: l.title,
        description: l.description,
        duration: l.duration,
        difficulty: l.difficulty as Lesson['difficulty'],
        order_index: l.order_index,
        is_premium: l.is_premium,
        unlocked: !l.is_premium,
        completed: false,
        progress: 0,
    }));
}

/**
 * Fetch a single lesson with content
 */
async function fetchLessonContent(lessonId: string): Promise<LessonContent | null> {
    const response = await fetch(`/api/lessons/${lessonId}`);
    if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error('Failed to fetch lesson content');
    }
    const data = await response.json();

    if (data.title && data.sections) {
        return {
            title: data.title,
            sections: data.sections,
        };
    }
    return null;
}

/**
 * Hook: Get lessons for a subject
 */
export function useLessons(subjectId: SubjectId) {
    return useQuery({
        queryKey: ['lessons', subjectId],
        queryFn: () => fetchLessons(subjectId),
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}

/**
 * Hook: Get lesson content by ID
 */
export function useLessonContent(lessonId: string) {
    return useQuery({
        queryKey: ['lesson', lessonId],
        queryFn: () => fetchLessonContent(lessonId),
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: !!lessonId,
    });
}
