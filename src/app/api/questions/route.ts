import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const subjectId = searchParams.get('subject');
        const limit = parseInt(searchParams.get('limit') || '10');

        // Query generated_questions table (AI-generated from PDFs)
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
                pdf_content:pdf_content_id (
                    grade,
                    subject,
                    topic_name
                )
            `)
            .eq('question_type', 'mcq') // Only MCQ for practice quiz
            .limit(limit);

        // Filter by subject if provided
        if (subjectId) {
            // Map frontend subject IDs to database subject patterns
            const subjectMap: Record<string, string> = {
                'math': 'math',
                'physics': 'phys',
                'chemistry': 'chim',
                'svt': 'svt'
            };
            const dbSubject = subjectMap[subjectId] || subjectId;

            // Get PDFs matching the subject
            const { data: subjectPdfs } = await supabase
                .from('pdf_content')
                .select('id')
                .ilike('subject', `%${dbSubject}%`);

            if (subjectPdfs && subjectPdfs.length > 0) {
                query = query.in('pdf_content_id', subjectPdfs.map(p => p.id));
            }
        }

        const { data, error } = await query;

        if (error) throw error;

        // Format questions for frontend - compatible with practice page format
        const questions = (data || []).map((q, index) => {
            // Parse options - may be JSON string or array
            let parsedOptions: string[] = [];
            if (q.options) {
                if (typeof q.options === 'string') {
                    try {
                        parsedOptions = JSON.parse(q.options);
                    } catch {
                        parsedOptions = [q.options];
                    }
                } else if (Array.isArray(q.options)) {
                    parsedOptions = q.options;
                }
            }

            // Find correct answer index
            let correctIndex = 0;
            if (q.correct_answer && parsedOptions.length > 0) {
                const idx = parsedOptions.findIndex(
                    opt => opt.toLowerCase().trim() === q.correct_answer?.toLowerCase().trim()
                );
                if (idx >= 0) correctIndex = idx;
            }

            // Get pdf_content data (handle array or object)
            const pdfContent = Array.isArray(q.pdf_content) ? q.pdf_content[0] : q.pdf_content;

            return {
                id: index + 1, // Practice page uses numeric IDs
                subject: pdfContent?.subject?.includes('math') ? 'math' :
                    pdfContent?.subject?.includes('phys') ? 'physics' :
                        pdfContent?.subject?.includes('chim') ? 'chemistry' : 'svt',
                difficulty: q.difficulty || 'Intermédiaire',
                question: q.question_text,
                options: parsedOptions.length >= 2 ? parsedOptions : ['A', 'B', 'C', 'D'], // Fallback options
                correct: correctIndex,
                explanation: q.solution_steps || 'Voir la solution détaillée.',
                topic: pdfContent?.topic_name || 'Quiz',
            };
        });

        return NextResponse.json({ questions });
    } catch (error) {
        console.error('Questions API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch questions' },
            { status: 500 }
        );
    }
}
