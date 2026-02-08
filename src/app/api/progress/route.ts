import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user progress
        const { data: progress, error: progressError } = await supabase
            .from('user_progress')
            .select('*')
            .eq('user_id', user.id)
            .single();

        if (progressError && progressError.code !== 'PGRST116') {
            throw progressError;
        }

        // Get subject progress
        const { data: subjectProgress, error: subjectError } = await supabase
            .from('subject_progress')
            .select('*')
            .eq('user_id', user.id);

        if (subjectError) throw subjectError;

        // Format subject progress
        const subjects: Record<string, { lessonsCompleted: number; problemsSolved: number; masteryScore: number }> = {};
        (subjectProgress || []).forEach(sp => {
            subjects[sp.subject_id] = {
                lessonsCompleted: sp.lessons_completed,
                problemsSolved: sp.problems_solved,
                masteryScore: sp.mastery_score,
            };
        });

        return NextResponse.json({
            xp: progress?.xp || 0,
            streak: progress?.streak || 0,
            lastStudyDate: progress?.last_study_date,
            subjectProgress: subjects,
        });
    } catch (error) {
        console.error('Progress GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch progress' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { action, data } = body;

        switch (action) {
            case 'add_xp': {
                const { amount } = data;

                // Upsert progress
                const { data: progress, error } = await supabase
                    .from('user_progress')
                    .upsert({
                        user_id: user.id,
                        xp: amount,
                    }, {
                        onConflict: 'user_id',
                    })
                    .select()
                    .single();

                if (error) {
                    // If upsert doesn't work, try update
                    await supabase.rpc('increment_xp', {
                        user_id_param: user.id,
                        amount_param: amount
                    });
                }

                return NextResponse.json({ success: true, xp: progress?.xp });
            }

            case 'update_streak': {
                const today = new Date().toISOString().split('T')[0];

                // Get current progress
                const { data: current } = await supabase
                    .from('user_progress')
                    .select('streak, last_study_date')
                    .eq('user_id', user.id)
                    .single();

                let newStreak = 1;
                if (current?.last_study_date) {
                    const lastDate = new Date(current.last_study_date);
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);

                    if (lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
                        newStreak = (current.streak || 0) + 1;
                    } else if (lastDate.toISOString().split('T')[0] === today) {
                        newStreak = current.streak || 1;
                    }
                }

                const { error } = await supabase
                    .from('user_progress')
                    .upsert({
                        user_id: user.id,
                        streak: newStreak,
                        last_study_date: today,
                    }, { onConflict: 'user_id' });

                if (error) throw error;

                return NextResponse.json({ success: true, streak: newStreak });
            }

            case 'complete_lesson': {
                const { lessonId, subjectId, xpEarned } = data;

                // Mark lesson complete
                await supabase
                    .from('completed_lessons')
                    .upsert({
                        user_id: user.id,
                        lesson_id: lessonId,
                        xp_earned: xpEarned,
                    }, { onConflict: 'user_id,lesson_id' });

                // Update subject progress
                await supabase.rpc('increment_subject_lessons', {
                    user_id_param: user.id,
                    subject_id_param: subjectId,
                });

                return NextResponse.json({ success: true });
            }

            default:
                return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
        }
    } catch (error) {
        console.error('Progress POST error:', error);
        return NextResponse.json(
            { error: 'Failed to update progress' },
            { status: 500 }
        );
    }
}
