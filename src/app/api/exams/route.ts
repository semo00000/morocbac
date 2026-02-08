import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const subjectId = searchParams.get('subject');

        // Map frontend subject IDs to database patterns
        const subjectPatterns: Record<string, string> = {
            'math': 'math',
            'physics': 'phys',
            'chemistry': 'chim',
            'svt': 'svt'
        };

        // Query pdf_content for exam-type content
        let query = supabase
            .from('pdf_content')
            .select('id, topic_name, subject, content_type, grade, page_count, file_path')
            .or('content_type.ilike.%examen%,content_type.ilike.%exam%,content_type.ilike.%national%,content_type.ilike.%exercices%')
            .order('grade', { ascending: false });

        if (subjectId && subjectPatterns[subjectId]) {
            query = query.ilike('subject', `%${subjectPatterns[subjectId]}%`);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Transform to exam format
        const exams = (data || []).map((pdf, index) => {
            // Extract year from file path if possible
            const yearMatch = pdf.file_path?.match(/\b(20\d{2})\b/);
            const year = yearMatch ? parseInt(yearMatch[1]) : 2024;

            // Determine session from content
            const isRattrapage = pdf.file_path?.toLowerCase().includes('rat') ||
                pdf.topic_name?.toLowerCase().includes('rat');

            return {
                id: pdf.id,
                title: pdf.topic_name || `Examen ${pdf.subject}`,
                subject_id: pdf.subject.includes('math') ? 'math' :
                    pdf.subject.includes('phys') ? 'physics' :
                        pdf.subject.includes('chim') ? 'chemistry' : 'svt',
                year,
                session: isRattrapage ? 'rattrapage' : 'normale',
                duration_minutes: (pdf.page_count || 3) * 30, // ~30 min per page
                total_points: 20,
                difficulty: pdf.page_count > 10 ? 'Avancé' : 'Intermédiaire',
                is_premium: false,
                completed: false,
                best_score: undefined
            };
        });

        return NextResponse.json({
            exams,
            total: exams.length
        });
    } catch (error) {
        console.error('Exams API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch exams', exams: [] },
            { status: 500 }
        );
    }
}
