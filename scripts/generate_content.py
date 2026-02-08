#!/usr/bin/env python3
"""Generate MCQs and Flashcards from extracted PDF content using Groq AI"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import json
import time
from supabase import create_client
from groq import Groq

# Initialize clients
supabase_url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
supabase_key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
groq_key = os.getenv('GROQ_API_KEY')

if not all([supabase_url, supabase_key, groq_key]):
    print("❌ Missing environment variables!")
    print(f"   SUPABASE_URL: {'✓' if supabase_url else '✗'}")
    print(f"   SUPABASE_KEY: {'✓' if supabase_key else '✗'}")
    print(f"   GROQ_API_KEY: {'✓' if groq_key else '✗'}")
    exit(1)

supabase = create_client(supabase_url, supabase_key)
groq = Groq(api_key=groq_key)

def generate_mcqs_from_content(content: str, subject: str, topic: str) -> list:
    """Generate MCQ questions from content using Groq"""
    prompt = f"""Tu es un professeur de {subject} au Maroc pour le baccalauréat.
À partir du contenu suivant sur "{topic}", génère 3 questions QCM avec 4 options chacune.

Contenu:
{content[:3000]}

Réponds UNIQUEMENT en JSON valide avec ce format exact:
[
  {{
    "question_text": "La question...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": "L'option correcte exactement comme écrite dans options",
    "difficulty": "Facile|Intermédiaire|Avancé",
    "solution_steps": ["Étape 1", "Étape 2"]
  }}
]"""

    try:
        response = groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000
        )
        
        text = response.choices[0].message.content.strip()
        # Extract JSON from response
        if '```json' in text:
            text = text.split('```json')[1].split('```')[0]
        elif '```' in text:
            text = text.split('```')[1].split('```')[0]
        
        questions = json.loads(text)
        return questions if isinstance(questions, list) else [questions]
    except Exception as e:
        print(f"  ⚠️ Error generating MCQs: {e}")
        return []

def generate_flashcards_from_content(content: str, subject: str, topic: str) -> list:
    """Generate flashcards from content using Groq"""
    prompt = f"""Tu es un professeur de {subject} au Maroc pour le baccalauréat.
À partir du contenu suivant sur "{topic}", génère 5 flashcards pour aider à mémoriser les concepts clés.

Contenu:
{content[:3000]}

Réponds UNIQUEMENT en JSON valide avec ce format exact:
[
  {{
    "front": "Question ou concept (court)",
    "back": "Réponse ou définition",
    "difficulty": "Facile|Intermédiaire|Avancé"
  }}
]"""

    try:
        response = groq.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000
        )
        
        text = response.choices[0].message.content.strip()
        if '```json' in text:
            text = text.split('```json')[1].split('```')[0]
        elif '```' in text:
            text = text.split('```')[1].split('```')[0]
        
        cards = json.loads(text)
        return cards if isinstance(cards, list) else [cards]
    except Exception as e:
        print(f"  ⚠️ Error generating flashcards: {e}")
        return []

def main():
    print("🎯 Content Generation Script")
    print("=" * 50)
    
    # Get PDFs that haven't been processed yet or have good content
    result = supabase.table('pdf_content').select(
        'id, topic_name, subject, content_type, raw_text'
    ).limit(30).execute()  # Process 30 at a time
    
    pdfs = result.data
    print(f"📚 Found {len(pdfs)} PDFs to process")
    
    total_mcqs = 0
    total_flashcards = 0
    
    for i, pdf in enumerate(pdfs):
        content = pdf.get('raw_text', '')
        if len(content) < 200:
            continue
            
        topic = pdf.get('topic_name', 'General')
        subject = pdf.get('subject', 'math')
        content_type = pdf.get('content_type', '')
        pdf_id = pdf['id']
        
        print(f"\n[{i+1}/{len(pdfs)}] Processing: {topic[:40]}...")
        
        # Generate MCQs for exercise-type content
        if content_type in ['exercices', 'cours', 'examen']:
            mcqs = generate_mcqs_from_content(content, subject, topic)
            for mcq in mcqs:
                try:
                    supabase.table('generated_questions').insert({
                        'pdf_content_id': pdf_id,
                        'question_text': mcq['question_text'],
                        'question_type': 'mcq',
                        'options': mcq['options'],
                        'correct_answer': mcq['correct_answer'],
                        'difficulty': mcq.get('difficulty', 'Intermédiaire'),
                        'solution_steps': mcq.get('solution_steps', []),
                        'points': 2
                    }).execute()
                    total_mcqs += 1
                except Exception as e:
                    print(f"    Insert error: {e}")
            print(f"  ✓ Generated {len(mcqs)} MCQs")
        
        # Generate flashcards for resume/cours content
        if content_type in ['resume', 'cours']:
            cards = generate_flashcards_from_content(content, subject, topic)
            for card in cards:
                try:
                    supabase.table('generated_flashcards').insert({
                        'pdf_content_id': pdf_id,
                        'front': card['front'],
                        'back': card['back'],
                        'difficulty': card.get('difficulty', 'Facile')
                    }).execute()
                    total_flashcards += 1
                except Exception as e:
                    print(f"    Insert error: {e}")
            print(f"  ✓ Generated {len(cards)} flashcards")
        
        # Rate limiting
        time.sleep(1)
    
    print("\n" + "=" * 50)
    print(f"✅ Generation complete!")
    print(f"   MCQs generated: {total_mcqs}")
    print(f"   Flashcards generated: {total_flashcards}")
    
    # Show totals
    q_count = supabase.table('generated_questions').select('id').execute()
    f_count = supabase.table('generated_flashcards').select('id').execute()
    print(f"\n📊 Database totals:")
    print(f"   Total MCQs: {len(q_count.data)}")
    print(f"   Total Flashcards: {len(f_count.data)}")

if __name__ == '__main__':
    main()
