#!/usr/bin/env python3
"""
After PDFs extracted, generate questions from them
"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
from supabase import create_client
from groq import Groq
import json
import re
import time

supabase = create_client(
    os.getenv('NEXT_PUBLIC_SUPABASE_URL'),
    os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
)
groq = Groq(api_key=os.getenv('GROQ_API_KEY'))

def extract_json(text: str):
    match = re.search(r'\[[\s\S]*\]', text)
    if match:
        try:
            return json.loads(match.group())
        except:
            pass
    return []

def generate_for_pdf(pdf_record):
    """Generate questions for one PDF"""
    pdf_id = pdf_record['id']
    subject = pdf_record['subject']
    topic = pdf_record['topic_name'] or 'Cours'
    text = pdf_record['raw_text'][:4000]  # First 4000 chars
    
    # Check if already has questions
    existing = supabase.table('generated_questions')\
        .select('id')\
        .eq('pdf_content_id', pdf_id)\
        .execute()
    
    if existing.data:
        return 0
    
    try:
        response = groq.chat.completions.create(
            model='llama-3.1-8b-instant',
            messages=[{
                'role': 'user',
                'content': f"""Génère 5 questions QCM en français pour {subject} - {topic}:

{text}

JSON array seulement:
[{{"question_text": "Question?", "options": ["A", "B", "C", "D"], "correct_answer": "A", "explanation": "Explication"}}]"""
            }],
            temperature=0.6,
            max_tokens=1500
        )
        
        questions = extract_json(response.choices[0].message.content)
        count = 0
        
        for q in questions:
            if not isinstance(q, dict) or len(q.get('options', [])) != 4:
                continue
            
            try:
                supabase.table('generated_questions').insert({
                    'pdf_content_id': pdf_id,
                    'question_text': str(q['question_text'])[:500],
                    'question_type': 'mcq',
                    'options': q['options'],
                    'correct_answer': str(q.get('correct_answer', q['options'][0]))[:200],
                    'explanation': str(q.get('explanation', ''))[:1000],
                    'difficulty': 'Intermédiaire',
                    'points': 10
                }).execute()
                count += 1
            except:
                pass
        
        return count
    except Exception as e:
        print(f"  Error: {e}")
        return 0

def main():
    print("🤖 Generating questions from extracted PDFs")
    print("=" * 60)
    
    # Get PDFs that need questions
    pdfs = supabase.table('pdf_content')\
        .select('*')\
        .eq('processed', False)\
        .limit(500)\
        .execute()
    
    print(f"📄 Processing {len(pdfs.data)} PDFs...")
    
    total = 0
    for i, pdf in enumerate(pdfs.data, 1):
        topic = pdf.get('topic_name') or 'Unknown'
        print(f"[{i}/{len(pdfs.data)}] {topic[:50]}...")
        count = generate_for_pdf(pdf)
        print(f"  ✅ {count} questions")
        total += count
        
        # Mark as processed
        supabase.table('pdf_content')\
            .update({'processed': True})\
            .eq('id', pdf['id'])\
            .execute()
        
        time.sleep(0.5)  # Rate limit
    
    print(f"\n✨ Generated {total} questions total")

if __name__ == '__main__':
    main()
