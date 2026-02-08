import { NextRequest, NextResponse } from 'next/server';

// Free translation using Google Translate API (no API key needed for basic usage)
// For production, consider using Google Cloud Translation API or DeepL

interface TranslationRequest {
    text: string | string[];
    targetLang: 'fr' | 'ar' | 'en';
    sourceLang?: 'fr' | 'ar' | 'en';
}

async function translateWithGoogle(text: string, targetLang: string, sourceLang: string = 'auto'): Promise<string> {
    // Using the unofficial Google Translate endpoint
    // For production, use the official Cloud Translation API
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        // Extract translated text from response
        if (data && data[0]) {
            return data[0].map((item: [string]) => item[0]).join('');
        }

        return text; // Fallback to original
    } catch (error) {
        console.error('Translation error:', error);
        return text;
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: TranslationRequest = await request.json();
        const { text, targetLang, sourceLang = 'fr' } = body;

        if (!text || !targetLang) {
            return NextResponse.json(
                { error: 'Missing text or targetLang' },
                { status: 400 }
            );
        }

        // Handle array of texts
        if (Array.isArray(text)) {
            const translations = await Promise.all(
                text.map(t => translateWithGoogle(t, targetLang, sourceLang))
            );
            return NextResponse.json({ translations });
        }

        // Single text translation
        const translation = await translateWithGoogle(text, targetLang, sourceLang);
        return NextResponse.json({ translation });

    } catch (error) {
        console.error('Translation API error:', error);
        return NextResponse.json(
            { error: 'Translation failed' },
            { status: 500 }
        );
    }
}

// Cache translations in memory for performance
const translationCache = new Map<string, string>();

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const text = searchParams.get('text');
    const targetLang = searchParams.get('lang') || 'ar';
    const sourceLang = searchParams.get('source') || 'fr';

    if (!text) {
        return NextResponse.json({ error: 'Missing text parameter' }, { status: 400 });
    }

    // Check cache
    const cacheKey = `${text}:${sourceLang}:${targetLang}`;
    if (translationCache.has(cacheKey)) {
        return NextResponse.json({
            translation: translationCache.get(cacheKey),
            cached: true
        });
    }

    const translation = await translateWithGoogle(text, targetLang, sourceLang);

    // Cache result
    translationCache.set(cacheKey, translation);

    return NextResponse.json({ translation, cached: false });
}
