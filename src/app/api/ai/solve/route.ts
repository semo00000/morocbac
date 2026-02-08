import Groq from 'groq-sdk';
import { NextRequest, NextResponse } from 'next/server';

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `Tu es un tuteur expert en mathématiques, physique, chimie et SVT pour les élèves marocains du baccalauréat. 

Règles:
1. Réponds TOUJOURS en français
2. Explique étape par étape de manière claire et pédagogique
3. Utilise des exemples concrets quand c'est utile
4. Si c'est un problème de maths, montre les calculs détaillés
5. Encourage l'élève et reste positif
6. Si la question n'est pas claire, demande des précisions
7. Format ta réponse avec des sections claires (utilise ## pour les titres)

Tu dois aider les élèves à comprendre, pas juste donner la réponse.`;

export async function POST(request: NextRequest) {
    try {
        const { message, subject, context } = await request.json();

        if (!message) {
            return NextResponse.json(
                { error: 'Message requis' },
                { status: 400 }
            );
        }

        const subjectContext = subject
            ? `L'élève étudie actuellement: ${subject}. `
            : '';

        const lessonContext = context
            ? `Contexte de la leçon: ${context}. `
            : '';

        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'system',
                    content: SYSTEM_PROMPT,
                },
                {
                    role: 'user',
                    content: `${subjectContext}${lessonContext}\n\nQuestion de l'élève: ${message}`,
                },
            ],
            temperature: 0.7,
            max_tokens: 2048,
        });

        const response = completion.choices[0]?.message?.content || 'Désolé, je n\'ai pas pu générer une réponse.';

        return NextResponse.json({ response });
    } catch (error) {
        console.error('Groq API error:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la génération de la réponse' },
            { status: 500 }
        );
    }
}
