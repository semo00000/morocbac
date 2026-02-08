'use server';

/**
 * Server Actions: Progress
 * Mutations for XP, streaks, and answer submissions
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface ActionResult {
    success: boolean;
    error?: string;
    data?: Record<string, unknown>;
}

export interface AnswerResult extends ActionResult {
    correct?: boolean;
    xpEarned?: number;
}

/**
 * Add XP to user's total
 */
export async function addXP(amount: number): Promise<ActionResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        // Get current XP
        const { data: progress, error: fetchError } = await supabase
            .from('user_progress')
            .select('xp')
            .eq('user_id', user.id)
            .single();

        if (fetchError) {
            console.error('Error fetching progress:', fetchError);
            return { success: false, error: 'Failed to fetch current progress' };
        }

        const newXP = (progress?.xp || 0) + amount;

        // Update XP
        const { error: updateError } = await supabase
            .from('user_progress')
            .update({
                xp: newXP,
                updated_at: new Date().toISOString(),
            })
            .eq('user_id', user.id);

        if (updateError) {
            console.error('Error updating XP:', updateError);
            return { success: false, error: 'Failed to update XP' };
        }

        revalidatePath('/dashboard');

        return {
            success: true,
            data: { newXP, added: amount },
        };
    } catch (error) {
        console.error('addXP error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}

/**
 * Update user's streak based on study activity
 */
export async function updateStreak(): Promise<ActionResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        const today = new Date().toISOString().split('T')[0];

        // Get current streak info
        const { data: progress, error: fetchError } = await supabase
            .from('user_progress')
            .select('streak, last_study_date')
            .eq('user_id', user.id)
            .single();

        if (fetchError) {
            console.error('Error fetching streak:', fetchError);
            return { success: false, error: 'Failed to fetch streak data' };
        }

        const lastStudy = progress?.last_study_date;
        const currentStreak = progress?.streak || 0;
        let newStreak = currentStreak;

        if (lastStudy !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastStudy === yesterdayStr) {
                // Studied yesterday, increment streak
                newStreak = currentStreak + 1;
            } else if (lastStudy !== today) {
                // Streak broken, reset to 1
                newStreak = 1;
            }

            // Update streak
            const { error: updateError } = await supabase
                .from('user_progress')
                .update({
                    streak: newStreak,
                    last_study_date: today,
                    updated_at: new Date().toISOString(),
                })
                .eq('user_id', user.id);

            if (updateError) {
                console.error('Error updating streak:', updateError);
                return { success: false, error: 'Failed to update streak' };
            }
        }

        revalidatePath('/dashboard');

        return {
            success: true,
            data: { streak: newStreak, studyDate: today },
        };
    } catch (error) {
        console.error('updateStreak error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}

/**
 * Submit an answer to a question
 */
export async function submitAnswer(
    questionId: number,
    answerIndex: number,
    correctIndex: number
): Promise<AnswerResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        const isCorrect = answerIndex === correctIndex;
        const xpEarned = isCorrect ? 10 : 0;

        if (isCorrect) {
            // Add XP for correct answer
            await addXP(xpEarned);

            // Update problems_solved count
            const { data: progress } = await supabase
                .from('user_progress')
                .select('problems_solved')
                .eq('user_id', user.id)
                .single();

            await supabase
                .from('user_progress')
                .update({
                    problems_solved: (progress?.problems_solved || 0) + 1,
                })
                .eq('user_id', user.id);
        }

        return {
            success: true,
            correct: isCorrect,
            xpEarned,
            data: { questionId, answerIndex, correctIndex },
        };
    } catch (error) {
        console.error('submitAnswer error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}

/**
 * Unlock an achievement
 */
export async function unlockAchievement(achievementId: string): Promise<ActionResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        // Check if already unlocked
        const { data: existing } = await supabase
            .from('user_achievements')
            .select('id')
            .eq('user_id', user.id)
            .eq('achievement_id', achievementId)
            .single();

        if (existing) {
            return { success: true, data: { alreadyUnlocked: true } };
        }

        // Get achievement XP reward
        const { data: achievement } = await supabase
            .from('achievements')
            .select('xp_reward')
            .eq('id', achievementId)
            .single();

        // Insert achievement unlock
        const { error: insertError } = await supabase
            .from('user_achievements')
            .insert({
                user_id: user.id,
                achievement_id: achievementId,
            });

        if (insertError) {
            console.error('Error unlocking achievement:', insertError);
            return { success: false, error: 'Failed to unlock achievement' };
        }

        // Add XP reward
        if (achievement?.xp_reward) {
            await addXP(achievement.xp_reward);
        }

        revalidatePath('/achievements');
        revalidatePath('/dashboard');

        return {
            success: true,
            data: {
                achievementId,
                xpReward: achievement?.xp_reward || 0,
            },
        };
    } catch (error) {
        console.error('unlockAchievement error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}
