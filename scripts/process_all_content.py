#!/usr/bin/env python3
"""
AI Content Processing Pipeline
Process raw PDF content into structured lessons, questions, and flashcards
"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import json
import time
import argparse
from supabase import create_client
from groq import Groq

# Initialize clients
supabase_url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
supabase_key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
groq_key = os.getenv('GROQ_API_KEY')

if not all([supabase_url, supabase_key, groq_key]):
    print("❌ Missing environment variables!")
    exit(1)

supabase = create_client(supabase_url, supabase_key)
groq = Groq(api_key=groq_key)

# ============================================
# LESSON GENERATION
# ============================================

def generate_structured_lesson(raw_text: str, topic: str, subject: str) -> dict:
    """Transform raw PDF text into a structured lesson using AI"""
    
    prompt = f"""Tu es un professeur expert en {subject} pour le baccalauréat marocain.
Transforme ce contenu brut en une leçon structurée et pédagogique.

CONTENU BRUT:
{raw_text[:4000]}

Génère une leçon structurée en JSON avec ce format EXACT:
{{
    "title": "Titre clair de la leçon",
    "introduction": "Paragraphe d'introduction engageant (2-3 phrases)",
    "objectives": ["Objectif 1", "Objectif 2", "Objectif 3"],
    "sections": [
        {{
            "title": "Titre de la section",
            "type": "theory",
            "content": "Contenu explicatif clair et bien formaté"
        }},
        {{
            "title": "Exemple",
            "type": "example", 
            "content": "Problème et sa solution détaillée"
        }}
    ],
    "key_formulas": [
        {{
            "formula": "f'(x) = ...",
            "explanation": "Explication de la formule"
        }}
    ],
    "summary": "Résumé des points clés (2-3 phrases)",
    "difficulty": "Facile|Intermédiaire|Avancé",
    "estimated_time_minutes": 30
}}

IMPORTANT: Réponds UNIQUEMENT avec du JSON valide, sans texte avant ou après."""

    try:
        response = groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=3000
        )
        
        text = response.choices[0].message.content.strip()
        
        # Extract JSON from response
        if '```json' in text:
            text = text.split('```json')[1].split('```')[0]
        elif '```' in text:
            text = text.split('```')[1].split('```')[0]
        
        lesson = json.loads(text)
        return lesson
    except Exception as e:
        print(f"    ⚠️ Lesson generation error: {e}")
        return None

# ============================================
# QUESTION GENERATION  
# ============================================

def generate_questions_from_exercises(raw_text: str, subject: str, topic: str) -> list:
    """Generate MCQ questions from exercise content"""
    
    prompt = f"""Tu es un professeur de {subject} au Maroc.
À partir de ces exercices, génère 5 questions QCM de qualité.

EXERCICES:
{raw_text[:3500]}

Génère 5 QCM en JSON:
[
    {{
        "question_text": "Question claire et précise",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_answer": "La bonne option exactement",
        "difficulty": "Facile|Intermédiaire|Avancé",
        "solution_steps": ["Étape 1", "Étape 2"],
        "points": 2
    }}
]

IMPORTANT: JSON valide uniquement."""

    try:
        response = groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=2500
        )
        
        text = response.choices[0].message.content.strip()
        if '```json' in text:
            text = text.split('```json')[1].split('```')[0]
        elif '```' in text:
            text = text.split('```')[1].split('```')[0]
        
        questions = json.loads(text)
        return questions if isinstance(questions, list) else []
    except Exception as e:
        print(f"    ⚠️ Question generation error: {e}")
        return []

# ============================================
# FLASHCARD GENERATION
# ============================================

def generate_flashcards(raw_text: str, subject: str, topic: str) -> list:
    """Generate flashcards from course/resume content"""
    
    prompt = f"""Tu es un professeur de {subject} au Maroc.
Crée 8 flashcards pour mémoriser les concepts clés.

CONTENU:
{raw_text[:3000]}

Génère 8 flashcards en JSON:
[
    {{
        "front": "Question ou concept (court)",
        "back": "Réponse ou définition",
        "difficulty": "Facile|Intermédiaire|Avancé"
    }}
]

IMPORTANT: JSON valide uniquement."""

    try:
        response = groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=2000
        )
        
        text = response.choices[0].message.content.strip()
        if '```json' in text:
            text = text.split('```json')[1].split('```')[0]
        elif '```' in text:
            text = text.split('```')[1].split('```')[0]
        
        cards = json.loads(text)
        return cards if isinstance(cards, list) else []
    except Exception as e:
        print(f"    ⚠️ Flashcard generation error: {e}")
        return []

# ============================================
# MAIN PROCESSING
# ============================================

def process_pdf(pdf: dict) -> dict:
    """Process a single PDF and return results"""
    results = {"lesson": None, "questions": [], "flashcards": []}
    
    raw_text = pdf.get('raw_text', '')
    if len(raw_text) < 200:
        return results
    
    topic = pdf.get('topic_name', 'Unknown')
    subject = pdf.get('subject', 'math')
    content_type = pdf.get('content_type', '')
    
    # Generate lesson for cours/resume
    if content_type in ['cours', 'resume']:
        lesson = generate_structured_lesson(raw_text, topic, subject)
        if lesson:
            results['lesson'] = lesson
    
    # Generate questions for exercices
    if content_type in ['exercices', 'cours']:
        questions = generate_questions_from_exercises(raw_text, subject, topic)
        results['questions'] = questions
    
    # Generate flashcards for resume/cours
    if content_type in ['resume', 'cours']:
        flashcards = generate_flashcards(raw_text, subject, topic)
        results['flashcards'] = flashcards
    
    return results

def save_results(pdf_id: str, pdf: dict, results: dict):
    """Save processing results to database"""
    
    # Save lesson
    if results['lesson']:
        lesson = results['lesson']
        try:
            supabase.table('processed_lessons').insert({
                'pdf_content_id': pdf_id,
                'title': lesson.get('title', pdf.get('topic_name', 'Untitled')),
                'subject': pdf.get('subject', 'math'),
                'grade': pdf.get('grade', '2Bac'),
                'difficulty': lesson.get('difficulty', 'Intermédiaire'),
                'estimated_time_minutes': lesson.get('estimated_time_minutes', 30),
                'introduction': lesson.get('introduction', ''),
                'objectives': lesson.get('objectives', []),
                'sections': lesson.get('sections', []),
                'key_formulas': lesson.get('key_formulas', []),
                'examples': lesson.get('examples', []),
                'summary': lesson.get('summary', '')
            }).execute()
        except Exception as e:
            print(f"    Lesson save error: {e}")
    
    # Save questions
    for q in results['questions']:
        try:
            supabase.table('generated_questions').insert({
                'pdf_content_id': pdf_id,
                'question_text': q['question_text'],
                'question_type': 'mcq',
                'options': q.get('options', []),
                'correct_answer': q.get('correct_answer', ''),
                'difficulty': q.get('difficulty', 'Intermédiaire'),
                'solution_steps': q.get('solution_steps', []),
                'points': q.get('points', 2)
            }).execute()
        except Exception as e:
            pass  # Skip duplicates
    
    # Save flashcards
    for f in results['flashcards']:
        try:
            supabase.table('generated_flashcards').insert({
                'pdf_content_id': pdf_id,
                'front': f['front'],
                'back': f['back'],
                'difficulty': f.get('difficulty', 'Facile')
            }).execute()
        except Exception as e:
            pass  # Skip duplicates

def main():
    parser = argparse.ArgumentParser(description='Process PDFs with AI')
    parser.add_argument('--limit', type=int, default=50, help='Number of PDFs to process')
    parser.add_argument('--subject', type=str, help='Filter by subject (math, phys, etc)')
    args = parser.parse_args()
    
    print("🎯 AI Content Processing Pipeline")
    print("=" * 50)
    
    # Build query
    query = supabase.table('pdf_content').select(
        'id, topic_name, subject, grade, content_type, raw_text'
    ).eq('processed', False).limit(args.limit)
    
    if args.subject:
        query = query.ilike('subject', f'%{args.subject}%')
    
    result = query.execute()
    pdfs = result.data
    
    print(f"📚 Found {len(pdfs)} unprocessed PDFs")
    
    stats = {"lessons": 0, "questions": 0, "flashcards": 0}
    
    for i, pdf in enumerate(pdfs):
        topic = pdf.get('topic_name', 'Unknown')[:40]
        print(f"\n[{i+1}/{len(pdfs)}] {topic}...")
        
        # Process
        results = process_pdf(pdf)
        
        # Save
        save_results(pdf['id'], pdf, results)
        
        # Update stats
        if results['lesson']:
            stats['lessons'] += 1
        stats['questions'] += len(results['questions'])
        stats['flashcards'] += len(results['flashcards'])
        
        # Mark as processed
        try:
            supabase.table('pdf_content').update({
                'processed': True,
                'lesson_generated': results['lesson'] is not None,
                'questions_generated': len(results['questions']) > 0,
                'flashcards_generated': len(results['flashcards']) > 0
            }).eq('id', pdf['id']).execute()
        except:
            pass
        
        print(f"    ✓ Lesson: {'Yes' if results['lesson'] else 'No'} | Q: {len(results['questions'])} | FC: {len(results['flashcards'])}")
        
        # Rate limit
        time.sleep(2)
    
    print("\n" + "=" * 50)
    print("✅ Processing complete!")
    print(f"   Lessons: {stats['lessons']}")
    print(f"   Questions: {stats['questions']}")
    print(f"   Flashcards: {stats['flashcards']}")

if __name__ == '__main__':
    main()
