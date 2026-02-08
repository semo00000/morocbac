import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

// Parse raw PDF text into structured sections
function parseContent(rawText: string, contentType: string) {
    // Clean the text
    const text = rawText
        .replace(/\r\n/g, '\n')
        .replace(/\x0c/g, '\n\n') // Page breaks
        .replace(/\n{3,}/g, '\n\n');

    // Detect section patterns in French academic PDFs
    const sectionPatterns = [
        /^(I+\)|[\dI]+[\.\)])\s*(.+)/m,  // I) or 1) or I.
        /^(Chapitre\s*\d*|Section\s*\d*|Partie\s*\d*)/mi,
        /^(\d+[\.\)])\s*([A-Z].+)/m,
        /^(Exercice\s*\d*|Solution|Correction)/mi,
        /^(Définition|Théorème|Propriété|Exemple|Remarque)/mi,
    ];

    interface Section {
        id: string;
        type: 'theory' | 'exercise';
        title: string;
        content: string;
        completed: boolean;
    }

    const sections: Section[] = [];
    const lines = text.split('\n');
    let currentSection: Section | null = null;
    let currentContent: string[] = [];

    const flushSection = () => {
        if (currentSection && currentContent.length > 0) {
            currentSection.content = currentContent.join('\n').trim();
            if (currentSection.content.length > 30) {
                sections.push(currentSection);
            }
        }
        currentContent = [];
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.length === 0) {
            currentContent.push('');
            return;
        }

        // Check if line looks like a heading
        const isHeading = sectionPatterns.some(p => p.test(trimmed)) ||
            (trimmed.length < 80 && trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed));

        if (isHeading) {
            flushSection();
            const isExercise = /exercice|solution|correction/i.test(trimmed);
            currentSection = {
                id: `section-${sections.length}`,
                type: isExercise ? 'exercise' : 'theory',
                title: trimmed.slice(0, 60) + (trimmed.length > 60 ? '...' : ''),
                content: '',
                completed: false,
            };
        } else {
            if (!currentSection && index === 0) {
                // Start with first paragraph if no heading detected
                currentSection = {
                    id: 'section-0',
                    type: contentType === 'exercices' ? 'exercise' : 'theory',
                    title: 'Introduction',
                    content: '',
                    completed: false,
                };
            }
            currentContent.push(trimmed);
        }
    });

    // Flush last section
    flushSection();

    // If no sections were created, make one from whole content
    if (sections.length === 0 && rawText.trim().length > 0) {
        sections.push({
            id: 'main',
            type: contentType === 'exercices' ? 'exercise' : 'theory',
            title: 'Contenu principal',
            content: rawText.slice(0, 5000), // Limit size
            completed: false,
        });
    }

    return sections.slice(0, 15); // Limit to 15 sections
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        // Get PDF content by ID
        const { data: pdf, error: pdfError } = await supabase
            .from('pdf_content')
            .select('id, topic_name, subject, content_type, raw_text, page_count, grade')
            .eq('id', id)
            .single();

        if (pdfError) throw pdfError;

        // Parse content into sections
        const sections = parseContent(pdf.raw_text || '', pdf.content_type || 'cours');

        // If still no sections, create default
        if (sections.length === 0) {
            sections.push({
                id: 'default',
                type: 'theory',
                title: pdf.topic_name || 'Contenu',
                content: `Ce document contient ${pdf.page_count || 1} pages de contenu ${pdf.content_type} en ${pdf.subject}.`,
                completed: false,
            });
        }

        return NextResponse.json({
            title: pdf.topic_name || 'Contenu du cours',
            subject: pdf.subject,
            contentType: pdf.content_type,
            grade: pdf.grade,
            pageCount: pdf.page_count,
            sections,
        });
    } catch (error) {
        console.error('Lesson detail API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch lesson', sections: [] },
            { status: 500 }
        );
    }
}
