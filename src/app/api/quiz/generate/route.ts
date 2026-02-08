import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

interface QuizRequest {
    subject?: string;
    topics?: string[];
    difficulty?: 'Facile' | 'Intermédiaire' | 'Avancé';
    questionCount?: number;
    includeWeakPoints?: boolean;
    grade?: '1Bac' | '2Bac';
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const body: QuizRequest = await request.json();

        const {
            subject,
            topics,
            difficulty,
            questionCount = 10,
            includeWeakPoints = false,
            grade,
        } = body;

        // Get current user for weak points
        const { data: { user } } = await supabase.auth.getUser();
        let weakTopicIds: string[] = [];

        // If user wants personalization, fetch their weak points
        if (includeWeakPoints && user) {
            const { data: weakPoints } = await supabase
                .from('user_weak_points')
                .select('topic_id, wrong_count, correct_count')
                .eq('user_id', user.id)
                .order('wrong_count', { ascending: false })
                .limit(5);

            weakTopicIds = (weakPoints || [])
                .filter(wp => wp.wrong_count > wp.correct_count)
                .map(wp => wp.topic_id);
        }

        // Build query for generated questions
        let query = supabase
            .from('generated_questions')
            .select(`
                id,
                question_text,
                question_type,
                options,
                correct_answer,
                solution_steps,
                difficulty,
                points,
                topic_id,
                pdf_content:pdf_content_id (
                    grade,
                    subject,
                    topic_name
                )
            `);

        // Apply filters
        if (difficulty) {
            query = query.eq('difficulty', difficulty);
        }

        if (topics && topics.length > 0) {
            // Filter by topic via pdf_content
            const { data: topicPdfs } = await supabase
                .from('pdf_content')
                .select('id')
                .in('topic_name', topics);

            if (topicPdfs && topicPdfs.length > 0) {
                query = query.in('pdf_content_id', topicPdfs.map(p => p.id));
            }
        }

        if (subject) {
            const { data: subjectPdfs } = await supabase
                .from('pdf_content')
                .select('id')
                .ilike('subject', `%${subject}%`);

            if (subjectPdfs && subjectPdfs.length > 0) {
                query = query.in('pdf_content_id', subjectPdfs.map(p => p.id));
            }
        }

        if (grade) {
            const { data: gradePdfs } = await supabase
                .from('pdf_content')
                .select('id')
                .eq('grade', grade);

            if (gradePdfs && gradePdfs.length > 0) {
                query = query.in('pdf_content_id', gradePdfs.map(p => p.id));
            }
        }

        // Fetch more questions than needed to allow for randomization
        const { data: allQuestions, error } = await query.limit(questionCount * 3);

        if (error) throw error;

        let questions = allQuestions || [];

        // Weight weak point questions higher
        if (weakTopicIds.length > 0) {
            const weakQuestions = questions.filter(q =>
                q.topic_id && weakTopicIds.includes(q.topic_id)
            );
            const otherQuestions = questions.filter(q =>
                !q.topic_id || !weakTopicIds.includes(q.topic_id)
            );

            // Include at least 30% weak point questions
            const weakCount = Math.min(
                Math.ceil(questionCount * 0.3),
                weakQuestions.length
            );
            const otherCount = questionCount - weakCount;

            questions = [
                ...shuffleArray(weakQuestions).slice(0, weakCount),
                ...shuffleArray(otherQuestions).slice(0, otherCount),
            ];
        } else {
            questions = shuffleArray(questions).slice(0, questionCount);
        }

        // Format response
        const formattedQuestions = questions.map((q, index) => {
            // Supabase may return joined relation as array or object
            const pdfContent = Array.isArray(q.pdf_content) ? q.pdf_content[0] : q.pdf_content;
            return {
                id: q.id,
                index: index + 1,
                questionText: q.question_text,
                questionType: q.question_type,
                options: q.options,
                correctAnswer: q.correct_answer,
                solutionSteps: q.solution_steps,
                difficulty: q.difficulty,
                points: q.points,
                topicName: pdfContent?.topic_name,
                subject: pdfContent?.subject,
            };
        });

        return NextResponse.json({
            quiz: {
                questionCount: formattedQuestions.length,
                totalPoints: formattedQuestions.reduce((sum, q) => sum + (q.points || 1), 0),
                questions: formattedQuestions,
                weakPointsIncluded: weakTopicIds.length > 0,
            }
        });
    } catch (error) {
        console.error('Quiz generation error:', error);
        return NextResponse.json(
            { error: 'Failed to generate quiz' },
            { status: 500 }
        );
    }
}

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
