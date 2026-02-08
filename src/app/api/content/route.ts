import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);

        const grade = searchParams.get('grade');
        const contentType = searchParams.get('type');
        const subject = searchParams.get('subject');
        const search = searchParams.get('search');
        const limit = parseInt(searchParams.get('limit') || '50');

        // Build query
        let query = supabase
            .from('pdf_content')
            .select('id, file_path, grade, subject, content_type, topic_name, page_count')
            .order('topic_name', { ascending: true })
            .limit(limit);

        if (grade) {
            query = query.eq('grade', grade);
        }

        if (contentType) {
            query = query.eq('content_type', contentType);
        }

        if (subject) {
            query = query.ilike('subject', `%${subject}%`);
        }

        if (search) {
            query = query.or(`topic_name.ilike.%${search}%,file_path.ilike.%${search}%`);
        }

        const { data: content, error } = await query;

        if (error) throw error;

        // Get unique subjects for filter
        const { data: subjectsData } = await supabase
            .from('pdf_content')
            .select('subject')
            .eq('grade', grade || '2Bac');

        const subjects = [...new Set((subjectsData || []).map(s => s.subject))];

        // Format response
        const formattedContent = (content || []).map(c => ({
            id: c.id,
            filePath: c.file_path,
            grade: c.grade,
            subject: c.subject,
            contentType: c.content_type,
            topicName: c.topic_name,
            pageCount: c.page_count,
        }));

        return NextResponse.json({
            content: formattedContent,
            subjects,
            total: formattedContent.length,
        });
    } catch (error) {
        console.error('Content API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch content' },
            { status: 500 }
        );
    }
}
