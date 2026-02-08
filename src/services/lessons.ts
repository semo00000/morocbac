/**
 * Services Layer: Lessons & Progress
 * Client-side service functions that call API routes
 * 
 * NOTE: This file is being deprecated in favor of:
 * - Server Components using Supabase services directly (src/lib/supabase/services/)
 * - React Query hooks for client components (src/hooks/)
 * - Server Actions for mutations (src/app/actions/)
 * 
 * The functions below are kept for backward compatibility during migration.
 */

import type { SubjectId } from '@/lib/utils';

// Types imported from supabase services
export interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number;
    lessonCount?: number;
    difficulty: 'Facile' | 'Intermédiaire' | 'Avancé';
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

export interface Question {
    id: number;
    subject: SubjectId;
    topic: string;
    question: string;
    options: string[];
    correct: number;
    difficulty: 'Facile' | 'Moyen' | 'Difficile';
}

/**
 * Get lessons for a subject
 * Fetches from API which queries Supabase
 */
export async function getLessons(subjectId: SubjectId): Promise<Lesson[]> {
    try {
        const response = await fetch(`/api/lessons?subject=${subjectId}`);
        if (!response.ok) throw new Error('API Error');

        const data = await response.json();

        if (data.lessons && data.lessons.length > 0) {
            return data.lessons.map((l: {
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
                lessonCount: 1,
                difficulty: l.difficulty,
                unlocked: !l.is_premium,
                completed: false,
                progress: 0,
            }));
        }

        return [];
    } catch (error) {
        console.error('Error fetching lessons:', error);
        return [];
    }
}

/**
 * Get lesson content by ID
 */
export async function getLessonContent(lessonId: string): Promise<LessonContent | null> {
    try {
        const response = await fetch(`/api/lessons/${lessonId}`);
        if (!response.ok) throw new Error('API Error');

        const data = await response.json();

        if (data.title && data.sections) {
            return {
                title: data.title,
                sections: data.sections,
            };
        }

        return null;
    } catch (error) {
        console.error('Error fetching lesson content:', error);
        return null;
    }
}

/**
 * Get questions, optionally filtered by subject
 */
export async function getQuestions(subjectId?: SubjectId): Promise<Question[]> {
    try {
        const url = subjectId
            ? `/api/questions?subject=${subjectId}`
            : '/api/questions';
        const response = await fetch(url);
        if (!response.ok) throw new Error('API Error');

        const data = await response.json();

        if (data.questions && data.questions.length > 0) {
            return data.questions;
        }

        return [];
    } catch (error) {
        console.error('Error fetching questions:', error);
        return [];
    }
}

/**
 * Submit an answer (validates against correct answer)
 * @deprecated Use submitAnswer Server Action instead
 */
export async function submitAnswer(questionId: number, answer: number): Promise<boolean> {
    console.warn('submitAnswer is deprecated. Use submitAnswer Server Action from @/app/actions');
    // Cannot validate without knowing correct answer, return false
    return false;
}

// ============================================
// Progress API Helpers
// @deprecated Use React Query hooks (useUserProgress, etc.) or Server Actions
// ============================================

export async function getUserProgress() {
    const response = await fetch('/api/progress');
    if (!response.ok) throw new Error('Failed to fetch progress');
    return response.json();
}

export async function addXP(amount: number) {
    const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_xp', data: { amount } }),
    });
    return response.json();
}

export async function updateStreak() {
    const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_streak', data: {} }),
    });
    return response.json();
}

export async function completeLesson(lessonId: string, subjectId: string, xpEarned: number = 100) {
    const response = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            action: 'complete_lesson',
            data: { lessonId, subjectId, xpEarned }
        }),
    });
    return response.json();
}

// ============================================
// Achievements API Helpers
// @deprecated Use React Query hooks (useAchievements) or Server Actions
// ============================================

export async function getAchievements() {
    const response = await fetch('/api/achievements');
    if (!response.ok) throw new Error('Failed to fetch achievements');
    return response.json();
}

export async function unlockAchievement(achievementId: string) {
    const response = await fetch('/api/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ achievementId }),
    });
    return response.json();
}

// ============================================
// Leaderboard API Helper
// @deprecated Use React Query hook (useLeaderboard)
// ============================================

export async function getLeaderboard(period: string = 'week', limit: number = 50) {
    const response = await fetch(`/api/leaderboard?period=${period}&limit=${limit}`);
    if (!response.ok) throw new Error('Failed to fetch leaderboard');
    return response.json();
}
