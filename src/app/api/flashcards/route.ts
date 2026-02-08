import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const subjectId = searchParams.get('subject');
        const limit = parseInt(searchParams.get('limit') || '50');

        // Query generated_flashcards from PDFs
        let query = supabase
            .from('generated_flashcards')
            .select(`
                id,
                front,
                back,
                difficulty,
                created_at,
                pdf_content:pdf_content_id (
                    id,
                    grade,
                    subject,
                    topic_name
                )
            `)
            .order('created_at', { ascending: false })
            .limit(limit);

        // Filter by subject if provided
        if (subjectId) {
            const subjectMap: Record<string, string> = {
                'math': 'math',
                'physics': 'phys',
                'chemistry': 'chim',
                'svt': 'svt'
            };
            const dbSubject = subjectMap[subjectId] || subjectId;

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

        // Group flashcards into decks by subject/topic
        interface DeckMap {
            [key: string]: {
                id: string;
                title: string;
                subject: string;
                emoji: string;
                cards: {
                    id: string;
                    front: string;
                    back: string;
                    nextReview: string;
                    interval: number;
                    easeFactor: number;
                    repetitions: number;
                }[];
            };
        }
        const decksMap: DeckMap = {};

        (data || []).forEach(card => {
            const pdfContent = Array.isArray(card.pdf_content) ? card.pdf_content[0] : card.pdf_content;
            const subject = pdfContent?.subject || 'general';
            const topic = pdfContent?.topic_name || 'General';
            const deckKey = `${subject}-${topic}`;

            if (!decksMap[deckKey]) {
                // Determine subject type and emoji
                let subjectType = 'math';
                let emoji = '📚';
                if (subject.includes('math')) {
                    subjectType = 'math';
                    emoji = '📐';
                } else if (subject.includes('phys')) {
                    subjectType = 'physics';
                    emoji = '⚡';
                } else if (subject.includes('chim')) {
                    subjectType = 'chemistry';
                    emoji = '⚗️';
                } else if (subject.includes('svt')) {
                    subjectType = 'svt';
                    emoji = '🧬';
                }

                decksMap[deckKey] = {
                    id: deckKey,
                    title: topic,
                    subject: subjectType,
                    emoji,
                    cards: []
                };
            }

            decksMap[deckKey].cards.push({
                id: card.id,
                front: card.front,
                back: card.back,
                nextReview: new Date().toISOString(),
                interval: 1,
                easeFactor: 2.5,
                repetitions: 0
            });
        });

        // Convert to array and add stats
        const decks = Object.values(decksMap).map(deck => ({
            ...deck,
            cardCount: deck.cards.length,
            dueCount: deck.cards.length, // All cards are "due" for first time
            mastery: 0,
            isPublic: true
        }));

        // Get all cards for a flat list
        const allCards = (data || []).map(card => ({
            id: card.id,
            front: card.front,
            back: card.back,
            difficulty: card.difficulty,
            nextReview: new Date().toISOString(),
            interval: 1,
            easeFactor: 2.5,
            repetitions: 0
        }));

        return NextResponse.json({
            decks,
            cards: allCards,
            totalCards: allCards.length,
            totalDecks: decks.length
        });
    } catch (error) {
        console.error('Flashcards API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch flashcards' },
            { status: 500 }
        );
    }
}
