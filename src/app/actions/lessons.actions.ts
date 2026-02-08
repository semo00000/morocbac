'use server';

/**
 * Server Actions: Lessons
 * Mutations for lesson completion and progress tracking
 */

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface ActionResult {
    success: boolean;
    error?: string;
    data?: Record<string, unknown>;
}

/**
 * Mark a lesson as completed
 */
export async function completeLesson(
    lessonId: string,
    subjectId: string,
    xpEarned: number = 100
): Promise<ActionResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        // Insert completed lesson record
        const { error: lessonError } = await supabase
            .from('completed_lessons')
            .upsert({
                user_id: user.id,
                lesson_id: lessonId,
                xp_earned: xpEarned,
                completed_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,lesson_id',
            });

        if (lessonError) {
            console.error('Error completing lesson:', lessonError);
            return { success: false, error: 'Failed to mark lesson as complete' };
        }

        // Update user progress
        const { data: progress } = await supabase
            .from('user_progress')
            .select('xp, lessons_completed')
            .eq('user_id', user.id)
            .single();

        await supabase
            .from('user_progress')
            .update({
                xp: (progress?.xp || 0) + xpEarned,
                lessons_completed: (progress?.lessons_completed || 0) + 1,
                updated_at: new Date().toISOString(),
            })
            .eq('user_id', user.id);

        // Update subject progress
        const { data: subjectProgress } = await supabase
            .from('subject_progress')
            .select('lessons_completed')
            .eq('user_id', user.id)
            .eq('subject_id', subjectId)
            .single();

        if (subjectProgress) {
            await supabase
                .from('subject_progress')
                .update({
                    lessons_completed: subjectProgress.lessons_completed + 1,
                })
                .eq('user_id', user.id)
                .eq('subject_id', subjectId);
        } else {
            await supabase
                .from('subject_progress')
                .insert({
                    user_id: user.id,
                    subject_id: subjectId,
                    lessons_completed: 1,
                });
        }

        revalidatePath('/dashboard');
        revalidatePath(`/subjects/${subjectId}`);

        return {
            success: true,
            data: { xpEarned, lessonId },
        };
    } catch (error) {
        console.error('completeLesson error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}

/**
 * Mark a section within a lesson as complete
 */
export async function markSectionComplete(
    lessonId: string,
    sectionId: number
): Promise<ActionResult> {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: 'Not authenticated' };
        }

        // For now, we'll track this client-side
        // Future: Add a completed_sections table

        return {
            success: true,
            data: { lessonId, sectionId },
        };
    } catch (error) {
        console.error('markSectionComplete error:', error);
        return { success: false, error: 'Unexpected error occurred' };
    }
}
