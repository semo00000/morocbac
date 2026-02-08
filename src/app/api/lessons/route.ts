import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const subjectId = searchParams.get('subject');
        const grade = searchParams.get('grade') || '2Bac';

        // Map frontend subject IDs to database subject patterns
        const subjectPatterns: Record<string, string> = {
            'math': 'math',
            'physics': 'phys',
            'chemistry': 'chim',
            'svt': 'svt'
        };

        // Query pdf_content - the real extracted PDFs
        let query = supabase
            .from('pdf_content')
            .select('id, topic_name, subject, content_type, grade, page_count')
            .eq('grade', grade)
            .order('topic_name', { ascending: true });

        // Filter by subject if provided
        if (subjectId && subjectPatterns[subjectId]) {
            query = query.ilike('subject', `%${subjectPatterns[subjectId]}%`);
        }

        const { data, error } = await query;

        if (error) throw error;

        // Group PDFs by topic_name to create "lessons"
        interface TopicGroup {
            id: string;
            title: string;
            description: string;
            duration: number;
            difficulty: string;
            order_index: number;
            is_premium: boolean;
            pdf_count: number;
            content_types: string[];
        }
        const topicsMap: Record<string, TopicGroup> = {};

        (data || []).forEach((pdf, index) => {
            const topicKey = pdf.topic_name || `topic-${index}`;

            if (!topicsMap[topicKey]) {
                topicsMap[topicKey] = {
                    id: pdf.id,
                    title: pdf.topic_name || 'Contenu du cours',
                    description: `${pdf.content_type === 'cours' ? 'Cours' : pdf.content_type === 'exercices' ? 'Exercices' : 'Résumé'} - ${pdf.subject}`,
                    duration: Math.ceil((pdf.page_count || 1) * 5), // ~5 min per page
                    difficulty: pdf.page_count > 20 ? 'Avancé' : pdf.page_count > 10 ? 'Intermédiaire' : 'Facile',
                    order_index: index,
                    is_premium: false,
                    pdf_count: 1,
                    content_types: [pdf.content_type]
                };
            } else {
                topicsMap[topicKey].pdf_count++;
                if (!topicsMap[topicKey].content_types.includes(pdf.content_type)) {
                    topicsMap[topicKey].content_types.push(pdf.content_type);
                }
            }
        });

        // Convert to array and enhance descriptions
        const lessons = Object.values(topicsMap).map(topic => ({
            ...topic,
            description: `${topic.pdf_count} document${topic.pdf_count > 1 ? 's' : ''} • ${topic.content_types.join(', ')}`
        }));

        return NextResponse.json({
            lessons,
            total: lessons.length,
            rawPdfCount: data?.length || 0
        });
    } catch (error) {
        console.error('Lessons API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch lessons', lessons: [] },
            { status: 500 }
        );
    }
}
