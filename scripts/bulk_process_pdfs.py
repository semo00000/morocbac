#!/usr/bin/env python3
"""Bulk process all PDFs from downloads folder into Supabase"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import sys
from pathlib import Path
from supabase import create_client
from groq import Groq
import json
import time
import re
import fitz  # PyMuPDF

# Initialize
supabase = create_client(
    os.getenv('NEXT_PUBLIC_SUPABASE_URL'),
    os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
)
groq = Groq(api_key=os.getenv('GROQ_API_KEY'))

DOWNLOADS_DIR = Path('../downloads/2Bac')
BATCH_SIZE = 10
DELAY_BETWEEN_BATCHES = 5  # seconds

# Subject mapping from folder names
SUBJECT_MAP = {
    'PC': 'physics',
    'SVT': 'svt',
    'Sciences Maths': 'math',
    'Sciences Économiques': 'economics'
}

def extract_pdf_text(pdf_path: Path) -> str:
    """Extract text from PDF using PyMuPDF"""
    try:
        doc = fitz.open(pdf_path)
        text = ""
        for page in doc:
            text += page.get_text()
        doc.close()
        return text.strip()
    except Exception as e:
        print(f"    Error extracting {pdf_path.name}: {e}")
        return ""

def extract_json(text: str):
    """Extract JSON from AI response"""
    match = re.search(r'\[[\s\S]*\]', text)
    if match:
        try:
            return json.loads(match.group())
        except:
            pass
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

def generate_questions(pdf_id: str, raw_text: str, subject: str, topic: str):
    """Generate questions using Groq AI"""
    content = raw_text[:3000] if len(raw_text) > 3000 else raw_text
    
    try:
        response = groq.chat.completions.create(
            model='llama-3.1-8b-instant',
            messages=[{
                'role': 'user',
                'content': f"""Génère 7 questions QCM en français pour ce cours de {subject} - {topic}:

{content}

Format JSON seulement (array de questions):
[{{"question_text": "question", "options": ["A", "B", "C", "D"], "correct_answer": "A", "explanation": "explication"}}]

IMPORTANT: 
- 4 options par question (A, B, C, D)
- Une seule bonne réponse
- Explication claire"""
            }],
            temperature=0.5,
            max_tokens=2000
        )
        
        questions = extract_json(response.choices[0].message.content)
        count = 0
        
        for q in questions:
            if isinstance(q, dict) and 'question_text' in q and 'options' in q:
                try:
                    supabase.table('generated_questions').insert({
                        'pdf_content_id': pdf_id,
                        'question_text': str(q['question_text'])[:500],
                        'question_type': 'mcq',
                        'options': q.get('options', [])[:4],  # Ensure max 4 options
                        'correct_answer': str(q.get('correct_answer', 'A'))[:10],
                        'explanation': str(q.get('explanation', ''))[:1000],
                        'difficulty': 'Intermédiaire',
                        'points': 10
                    }).execute()
                    count += 1
                except Exception as e:
                    print(f"      Failed to insert question: {e}")
        
        return count
    except Exception as e:
        print(f"    Question generation error: {e}")
        return 0

def process_pdf(pdf_path: Path, subject: str) -> dict:
    """Process a single PDF file"""
    # Extract text
    raw_text = extract_pdf_text(pdf_path)
    if not raw_text or len(raw_text) < 100:
        return {'status': 'skip', 'reason': 'text too short'}
    
    # Get topic from filename
    topic_name = pdf_path.stem.replace('-', ' ').replace('_', ' ')
    
    # Check if already processed
    existing = supabase.table('pdf_content')\
        .select('id')\
        .eq('topic_name', topic_name)\
        .eq('subject', subject)\
        .execute()
    
    if existing.data:
        return {'status': 'exists', 'pdf_id': existing.data[0]['id']}
    
    # Insert PDF content
    try:
        result = supabase.table('pdf_content').insert({
            'topic_name': topic_name[:200],
            'subject': subject,
            'file_path': str(pdf_path),  # Add file path
            'raw_text': raw_text[:50000],  # Limit size
            'processed': False
        }).execute()
        
        pdf_id = result.data[0]['id']
        
        # Generate questions
        q_count = generate_questions(pdf_id, raw_text, subject, topic_name)
        
        # Mark as processed
        supabase.table('pdf_content')\
            .update({'processed': True})\
            .eq('id', pdf_id)\
            .execute()
        
        return {
            'status': 'success',
            'pdf_id': pdf_id,
            'questions': q_count
        }
    except Exception as e:
        return {'status': 'error', 'error': str(e)}

def main():
    print("🚀 Bulk PDF Processing - MorocBac")
    print("=" * 60)
    
    if not DOWNLOADS_DIR.exists():
        print(f"❌ Directory not found: {DOWNLOADS_DIR}")
        sys.exit(1)
    
    # Find all PDFs
    all_pdfs = []
    for subject_dir in DOWNLOADS_DIR.iterdir():
        if subject_dir.is_dir() and subject_dir.name in SUBJECT_MAP:
            subject = SUBJECT_MAP[subject_dir.name]
            pdfs = list(subject_dir.rglob('*.pdf'))
            all_pdfs.extend([(pdf, subject) for pdf in pdfs])
            print(f"📁 {subject_dir.name}: {len(pdfs)} PDFs")
    
    print(f"\n📊 Total PDFs to process: {len(all_pdfs)}")
    print("=" * 60)
    
    # Process in batches
    total_processed = 0
    total_questions = 0
    total_skipped = 0
    total_errors = 0
    
    for i in range(0, len(all_pdfs), BATCH_SIZE):
        batch = all_pdfs[i:i + BATCH_SIZE]
        batch_num = (i // BATCH_SIZE) + 1
        total_batches = (len(all_pdfs) + BATCH_SIZE - 1) // BATCH_SIZE
        
        print(f"\n📦 Batch {batch_num}/{total_batches}")
        print("-" * 60)
        
        for pdf_path, subject in batch:
            print(f"  Processing: {pdf_path.name[:50]}...")
            
            result = process_pdf(pdf_path, subject)
            
            if result['status'] == 'success':
                print(f"    ✅ {result['questions']} questions generated")
                total_processed += 1
                total_questions += result['questions']
            elif result['status'] == 'exists':
                print(f"    ⏭️  Already in database")
                total_skipped += 1
            elif result['status'] == 'skip':
                print(f"    ⚠️  Skipped: {result['reason']}")
                total_skipped += 1
            else:
                print(f"    ❌ Error: {result.get('error', 'unknown')}")
                total_errors += 1
            
            time.sleep(0.5)  # Rate limit
        
        # Delay between batches
        if i + BATCH_SIZE < len(all_pdfs):
            print(f"\n⏸️  Waiting {DELAY_BETWEEN_BATCHES}s before next batch...")
            time.sleep(DELAY_BETWEEN_BATCHES)
    
    # Final stats
    print("\n" + "=" * 60)
    print("✨ Processing Complete!")
    print(f"  📄 Processed: {total_processed}")
    print(f"  ❓ Questions generated: {total_questions}")
    print(f"  ⏭️  Skipped: {total_skipped}")
    print(f"  ❌ Errors: {total_errors}")
    
    # Show final DB counts
    pdfs = supabase.table('pdf_content').select('id').execute()
    questions = supabase.table('generated_questions').select('id').execute()
    print(f"\n📊 Database totals:")
    print(f"  PDFs: {len(pdfs.data)}")
    print(f"  Questions: {len(questions.data)}")
    print("=" * 60)

if __name__ == '__main__':
    main()
