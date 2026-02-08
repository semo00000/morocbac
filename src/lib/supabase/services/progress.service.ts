/**
 * Supabase Service: User Progress
 * Server-side queries for user progress and stats
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import type { SubjectId } from './lessons.service';

export interface UserProgress {
    id: string;
    user_id: string;
    xp: number;
    streak: number;
    last_study_date: string | null;
    lessons_completed: number;
    problems_solved: number;
}

export interface SubjectProgress {
    id: string;
    user_id: string;
    subject_id: SubjectId;
    lessons_completed: number;
    problems_solved: number;
    mastery_score: number;
}

export interface CompletedLesson {
    id: string;
    lesson_id: string;
    completed_at: string;
    xp_earned: number;
}

/**
 * Get current user's progress
 */
export async function getUserProgress(
    supabase: SupabaseClient<Database>
): Promise<UserProgress | null> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const { data, error } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user.id)
        .single();

    if (error) {
        console.error('Error fetching user progress:', error);
        return null;
    }

    return data as UserProgress;
}

/**
 * Get progress for a specific subject
 */
export async function getSubjectProgress(
    supabase: SupabaseClient<Database>,
    subjectId: SubjectId
): Promise<SubjectProgress | null> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return null;
    }

    const { data, error } = await supabase
        .from('subject_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('subject_id', subjectId)
        .single();

    if (error && error.code !== 'PGRST116') {
        // PGRST116 = no rows returned, which is fine
        console.error('Error fetching subject progress:', error);
        return null;
    }

    return data as SubjectProgress | null;
}

/**
 * Get all completed lesson IDs for current user
 */
export async function getCompletedLessons(
    supabase: SupabaseClient<Database>
): Promise<string[]> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    const { data, error } = await supabase
        .from('completed_lessons')
        .select('lesson_id')
        .eq('user_id', user.id);

    if (error) {
        console.error('Error fetching completed lessons:', error);
        return [];
    }

    return (data || []).map(item => item.lesson_id);
}

/**
 * Get user's achievements
 */
export async function getUserAchievements(
    supabase: SupabaseClient<Database>
): Promise<{ achievement_id: string; unlocked_at: string }[]> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return [];
    }

    const { data, error } = await supabase
        .from('user_achievements')
        .select('achievement_id, unlocked_at')
        .eq('user_id', user.id);

    if (error) {
        console.error('Error fetching user achievements:', error);
        return [];
    }

    return data || [];
}

/**
 * Get all available achievements
 */
export async function getAchievements(
    supabase: SupabaseClient<Database>
): Promise<{
    id: string;
    title: string;
    description: string;
    icon: string;
    xp_reward: number;
    category: string;
}[]> {
    const { data, error } = await supabase
        .from('achievements')
        .select('id, title, description, icon, xp_reward, category');

    if (error) {
        console.error('Error fetching achievements:', error);
        return [];
    }

    return data || [];
}

/**
 * Get leaderboard entries
 */
export async function getLeaderboard(
    supabase: SupabaseClient<Database>,
    limit: number = 50
): Promise<{
    user_id: string;
    display_name: string | null;
    avatar: string;
    xp: number;
    streak: number;
    rank: number | null;
}[]> {
    const { data, error } = await supabase
        .from('leaderboard_cache')
        .select('user_id, display_name, avatar, xp, streak, rank')
        .order('xp', { ascending: false })
        .limit(limit);

    if (error) {
        console.error('Error fetching leaderboard:', error);
        return [];
    }

    return data || [];
}
