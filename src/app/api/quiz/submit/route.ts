import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// POST: Submit quiz answers and update weak points
export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { answers } = await request.json();
        // answers: [{ questionId, topicId, isCorrect }]

        if (!answers || !Array.isArray(answers)) {
            return NextResponse.json({ error: 'Invalid answers format' }, { status: 400 });
        }

        // Group by topic
        const topicResults: Record<string, { correct: number; wrong: number }> = {};

        for (const answer of answers) {
            if (!answer.topicId) continue;

            if (!topicResults[answer.topicId]) {
                topicResults[answer.topicId] = { correct: 0, wrong: 0 };
            }

            if (answer.isCorrect) {
                topicResults[answer.topicId].correct++;
            } else {
                topicResults[answer.topicId].wrong++;
            }
        }

        // Update weak points for each topic
        for (const [topicId, results] of Object.entries(topicResults)) {
            // Try to get existing record
            const { data: existing } = await supabase
                .from('user_weak_points')
                .select('*')
                .eq('user_id', user.id)
                .eq('topic_id', topicId)
                .single();

            if (existing) {
                // Update existing
                await supabase
                    .from('user_weak_points')
                    .update({
                        correct_count: existing.correct_count + results.correct,
                        wrong_count: existing.wrong_count + results.wrong,
                        last_attempted: new Date().toISOString(),
                    })
                    .eq('id', existing.id);
            } else {
                // Insert new
                await supabase
                    .from('user_weak_points')
                    .insert({
                        user_id: user.id,
                        topic_id: topicId,
                        correct_count: results.correct,
                        wrong_count: results.wrong,
                    });
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Submit answers error:', error);
        return NextResponse.json(
            { error: 'Failed to submit answers' },
            { status: 500 }
        );
    }
}

// GET: Fetch user's weak points
export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: weakPoints, error } = await supabase
            .from('user_weak_points')
            .select(`
                id,
                topic_id,
                correct_count,
                wrong_count,
                last_attempted,
                topic:extracted_topics!topic_id (
                    topic_name,
                    key_concepts
                )
            `)
            .eq('user_id', user.id)
            .order('wrong_count', { ascending: false });

        if (error) throw error;

        // Calculate weakness score
        const formattedWeakPoints = (weakPoints || []).map(wp => {
            const total = wp.correct_count + wp.wrong_count;
            const weaknessScore = total > 0
                ? (wp.wrong_count / total) * 100
                : 0;

            // Supabase may return joined relation as array or object
            const topic = Array.isArray(wp.topic) ? wp.topic[0] : wp.topic;

            return {
                topicId: wp.topic_id,
                topicName: topic?.topic_name,
                keyConcepts: topic?.key_concepts,
                correctCount: wp.correct_count,
                wrongCount: wp.wrong_count,
                weaknessScore: Math.round(weaknessScore),
                lastAttempted: wp.last_attempted,
            };
        });

        return NextResponse.json({ weakPoints: formattedWeakPoints });
    } catch (error) {
        console.error('Get weak points error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch weak points' },
            { status: 500 }
        );
    }
}
