#!/usr/bin/env python3
"""Quick AI content generation from PDFs"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import json
import time
import re
from supabase import create_client
from groq import Groq

# Initialize
supabase = create_client(
    os.getenv('NEXT_PUBLIC_SUPABASE_URL'),
    os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
)
groq = Groq(api_key=os.getenv('GROQ_API_KEY'))

def extract_json(text):
    """Extract JSON array from AI response"""
    # Try to find JSON array
    match = re.search(r'\[[\s\S]*\]', text)
    if match:
        try:
            return json.loads(match.group())
        except:
            pass
    
    # Try code block extraction
    if '```' in text:
        parts = text.split('```')
        for part in parts:
            if part.strip().startswith('json'):
                part = part[4:]
            try:
                return json.loads(part.strip())
            except:
                continue
    return []

def validate_content_quality(text: str) -> dict:
    """Validate and analyze content quality"""
    issues = []
    
    # Check length
    if len(text) < 200:
        issues.append("Content too short")
    
    # Detect LaTeX formulas
    latex_count = text.count('$') + text.count('\\frac') + text.count('\\int')
    has_math = latex_count > 3
    
    # Detect markdown formatting
    has_markdown = '##' in text or '**' in text or '- ' in text
    
    # Check for unusual characters (encoding issues)
    non_ascii = sum(1 for c in text if ord(c) > 127) / max(len(text), 1)
    if non_ascii > 0.3:  # More than 30% non-ASCII
        issues.append("High non-ASCII ratio - possible encoding issue")
    
    # Check for excessive whitespace
    if text.count('\n\n\n') > 10:
        issues.append("Excessive whitespace")
    
    return {
        'valid': len(issues) == 0,
        'issues': issues,
        'length': len(text),
        'has_math': has_math,
        'has_markdown': has_markdown,
        'quality_score': min(100, len(text) // 20) if len(issues) == 0 else 0
    }

def generate_content(pdf_id, topic, raw_text, subject):
    """Generate flashcards and questions from raw text"""
    results = {'flashcards': 0, 'questions': 0}
    
    # Truncate text for API
    content = raw_text[:2500] if len(raw_text) > 2500 else raw_text
    
    # Generate flashcards
    try:
        response = groq.chat.completions.create(
            model='llama-3.1-8b-instant',
            messages=[{
                'role': 'user',
                'content': f"""Génère 5 flashcards en français pour ce cours de {subject}:

{content}

Format JSON seulement:
[{{"front": "question courte", "back": "réponse"}}]"""
            }],
            temperature=0.4,
            max_tokens=1500
        )
        
        cards = extract_json(response.choices[0].message.content)
        for card in cards:
            if isinstance(card, dict) and 'front' in card and 'back' in card:
                try:
                    supabase.table('generated_flashcards').insert({
                        'pdf_content_id': pdf_id,
                        'front': str(card['front'])[:500],
                        'back': str(card['back'])[:1000],
                        'difficulty': 'Intermédiaire'
                    }).execute()
                    results['flashcards'] += 1
                except:
                    pass
    except Exception as e:
        print(f"    Flashcard error: {e}")
    
    # Generate MCQs
    try:
        response = groq.chat.completions.create(
            model='llama-3.1-8b-instant',
            messages=[{
                'role': 'user',
                'content': f"""Génère 3 questions QCM en français pour ce cours de {subject}:

{content}

Format JSON seulement:
[{{"question_text": "la question", "options": ["A", "B", "C", "D"], "correct_answer": "A"}}]"""
            }],
            temperature=0.4,
            max_tokens=1500
        )
        
        questions = extract_json(response.choices[0].message.content)
        for q in questions:
            if isinstance(q, dict) and 'question_text' in q:
                try:
                    supabase.table('generated_questions').insert({
                        'pdf_content_id': pdf_id,
                        'question_text': str(q['question_text'])[:500],
                        'question_type': 'mcq',
                        'options': q.get('options', []),
                        'correct_answer': str(q.get('correct_answer', ''))[:200],
                        'difficulty': 'Intermédiaire',
                        'points': 2
                    }).execute()
                    results['questions'] += 1
                except:
                    pass
    except Exception as e:
        print(f"    MCQ error: {e}")
    
    return results

# Main
print("🎯 Quick Content Generation")
print("=" * 50)

# Reset some PDFs
print("Resetting processed flags...")
pdfs_to_reset = supabase.table('pdf_content').select('id').eq('processed', True).limit(15).execute()
for pdf in pdfs_to_reset.data:
    supabase.table('pdf_content').update({'processed': False}).eq('id', pdf['id']).execute()
print(f"Reset {len(pdfs_to_reset.data)} PDFs")

# Get PDFs to process
result = supabase.table('pdf_content').select(
    'id, topic_name, subject, raw_text'
).eq('processed', False).limit(10).execute()

pdfs = result.data
print(f"Processing {len(pdfs)} PDFs")

total_fc, total_q = 0, 0

for i, pdf in enumerate(pdfs):
    topic = (pdf.get('topic_name') or 'Unknown')[:35]
    raw_text = pdf.get('raw_text') or ''
    subject = pdf.get('subject') or 'math'
    
    print(f"\n[{i+1}/{len(pdfs)}] {topic}...")
    
    # Validate content quality
    quality = validate_content_quality(raw_text)
    if not quality['valid']:
        print(f"  ⚠️  Quality issues: {', '.join(quality['issues'])}")
        if quality['length'] < 200:
            print("  Skipped - too short")
            continue
    
    # Log quality metrics
    if quality['has_math']:
        print(f"  📐 Math content detected")
    if quality['quality_score'] > 80:
        print(f"  ✨ High quality content (score: {quality['quality_score']})")
    
    results = generate_content(pdf['id'], topic, raw_text, subject)
    print(f"  ✓ FC: {results['flashcards']} | Q: {results['questions']}")
    
    total_fc += results['flashcards']
    total_q += results['questions']
    
    # Mark processed
    supabase.table('pdf_content').update({'processed': True}).eq('id', pdf['id']).execute()
    
    time.sleep(1.5)  # Rate limit

print("\n" + "=" * 50)
print(f"✅ Done! Generated {total_fc} flashcards, {total_q} questions")

# Show DB totals
fc = supabase.table('generated_flashcards').select('id').execute()
q = supabase.table('generated_questions').select('id').execute()
print(f"📊 DB totals: {len(fc.data)} flashcards, {len(q.data)} questions")
