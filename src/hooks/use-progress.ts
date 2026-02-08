'use client';

/**
 * React Query Hooks: User Progress
 * Client-side data fetching with caching for user progress and stats
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { SubjectId } from '@/lib/supabase/services';

export interface UserProgress {
    xp: number;
    streak: number;
    last_study_date: string | null;
    lessons_completed: number;
    problems_solved: number;
}

export interface SubjectProgress {
    subject_id: SubjectId;
    lessons_completed: number;
    problems_solved: number;
    mastery_score: number;
}

/**
 * Fetch user progress from API
 */
async function fetchProgress(): Promise<UserProgress | null> {
    const response = await fetch('/api/progress');
    if (!response.ok) {
        if (response.status === 401) return null; // Not authenticated
        throw new Error('Failed to fetch progress');
    }
    const data = await response.json();
    return data.progress || null;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
    category: 'learning' | 'streak' | 'mastery' | 'social';
    unlocked: boolean;
    progress?: number;
    total?: number;
}

/**
 * Fetch achievements from API
 */
async function fetchAchievements(): Promise<Achievement[]> {
    const response = await fetch('/api/achievements');
    if (!response.ok) {
        throw new Error('Failed to fetch achievements');
    }
    const data = await response.json();
    return data.achievements;
}

/**
 * Fetch leaderboard from API
 */
async function fetchLeaderboard(period: string = 'week', limit: number = 50) {
    const response = await fetch(`/api/leaderboard?period=${period}&limit=${limit}`);
    if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
    }
    return response.json();
}

/**
 * Hook: Get current user's progress
 */
export function useUserProgress() {
    return useQuery({
        queryKey: ['user-progress'],
        queryFn: fetchProgress,
        staleTime: 30 * 1000, // 30 seconds
    });
}

/**
 * Hook: Get user's achievements
 */
export function useAchievements() {
    return useQuery({
        queryKey: ['achievements'],
        queryFn: fetchAchievements,
        staleTime: 60 * 1000, // 1 minute
    });
}

/**
 * Hook: Get leaderboard
 */
export function useLeaderboard(period: string = 'week', limit: number = 50) {
    return useQuery({
        queryKey: ['leaderboard', period, limit],
        queryFn: () => fetchLeaderboard(period, limit),
        staleTime: 60 * 1000, // 1 minute
    });
}

/**
 * Hook: Add XP mutation
 */
export function useAddXP() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (amount: number) => {
            const response = await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'add_xp', data: { amount } }),
            });
            if (!response.ok) throw new Error('Failed to add XP');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-progress'] });
            queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
        },
    });
}

/**
 * Hook: Update streak mutation
 */
export function useUpdateStreak() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const response = await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'update_streak', data: {} }),
            });
            if (!response.ok) throw new Error('Failed to update streak');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-progress'] });
        },
    });
}

/**
 * Hook: Complete lesson mutation
 */
export function useCompleteLesson() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ lessonId, subjectId, xpEarned = 100 }: {
            lessonId: string;
            subjectId: SubjectId;
            xpEarned?: number;
        }) => {
            const response = await fetch('/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'complete_lesson',
                    data: { lessonId, subjectId, xpEarned }
                }),
            });
            if (!response.ok) throw new Error('Failed to complete lesson');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-progress'] });
            queryClient.invalidateQueries({ queryKey: ['lessons'] });
            queryClient.invalidateQueries({ queryKey: ['achievements'] });
        },
    });
}

/**
 * Hook: Unlock achievement mutation
 */
export function useUnlockAchievement() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (achievementId: string) => {
            const response = await fetch('/api/achievements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ achievementId }),
            });
            if (!response.ok) throw new Error('Failed to unlock achievement');
            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['achievements'] });
            queryClient.invalidateQueries({ queryKey: ['user-progress'] });
        },
    });
}
