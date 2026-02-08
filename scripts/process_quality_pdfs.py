#!/usr/bin/env python3
"""
WORKING PDF Processor - Extracts CLEAN readable lessons and generates questions
NO JUNK WHITESPACE - REAL QUALITY CONTENT ONLY
"""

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

supabase = create_client(
    os.getenv('NEXT_PUBLIC_SUPABASE_URL'),
    os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
)
groq = Groq(api_key=os.getenv('GROQ_API_KEY'))

DOWNLOADS_DIR = Path('../downloads/2Bac')
SUBJECT_MAP = {
    'PC': 'physics',
    'SVT': 'svt',
    'Sciences Maths': 'math',
    'Sciences Économiques': 'economics'
}

def clean_pdf_text(text: str) -> str:
    """Clean PDF text - remove junk whitespace, keep only readable content"""
    # Remove null bytes
    text = text.replace('\x00', '')
    
    # Remove excessive whitespace but keep paragraphs
    lines = text.split('\n')
    cleaned_lines = []
    
    for line in lines:
        # Remove leading/trailing whitespace
        line = line.strip()
        # Skip lines that are just whitespace or single characters
        if len(line) > 3:
            cleaned_lines.append(line)
    
    # Join with single newlines, then fix excessive newlines
    cleaned = '\n'.join(cleaned_lines)
    cleaned = re.sub(r'\n{3,}', '\n\n', cleaned)  # Max 2 newlines
    
    return cleaned.strip()

def extract_readable_content(pdf_path: Path) -> tuple[str, str]:
    """Extract CLEAN, READABLE content from PDF"""
    try:
        doc = fitz.open(pdf_path)
        full_text = ""
        
        for page in doc:
            full_text += page.get_text()
        
        doc.close()
        
        # Clean the text
        cleaned = clean_pdf_text(full_text)
        
        # Get a preview (first 500 chars for quality check)
        preview = cleaned[:500] if len(cleaned) > 500 else cleaned
        
        return cleaned, preview
        
    except Exception as e:
        print(f"    Error extracting {pdf_path.name}: {e}")
        return "", ""

def extract_json(text: str):
    """Extract JSON from AI response"""
    match = re.search(r'\[[\s\S]*\]', text)
    if match:
        try:
            return json.loads(match.group())
        except:
            pass
    return []

def generate_questions(pdf_id: str, clean_text: str, subject: str, topic: str) -> int:
    """Generate questions using Groq AI from CLEAN text"""
    # Use first 3000 chars of CLEAN text
    content = clean_text[:3000]
    
    try:
        response = groq.chat.completions.create(
            model='llama-3.1-8b-instant',
            messages=[{
                'role': 'user',
                'content': f"""Génère 7 questions QCM en français pour ce cours de {subject} sur {topic}:

{content}

Retourne SEULEMENT un array JSON:
[{{"question_text": "Question claire?", "options": ["Réponse A", "Réponse B", "Réponse C", "Réponse D"], "correct_answer": "Réponse A", "explanation": "Explication courte"}}]

IMPORTANT:
- 4 options COMPLÈTES par question
- La bonne réponse doit être identique à une des options
- Explication claire en français"""
            }],
            temperature=0.6,
            max_tokens=2000
        )
        
        questions = extract_json(response.choices[0].message.content)
        inserted = 0
        
        for q in questions:
            if not isinstance(q, dict) or 'question_text' not in q:
                continue
                
            options = q.get('options', [])
            if len(options) != 4:
                continue
                
            try:
                supabase.table('generated_questions').insert({
                    'pdf_content_id': pdf_id,
                    'question_text': str(q['question_text'])[:500],
                    'question_type': 'mcq',
                    'options': options,
                    'correct_answer': str(q.get('correct_answer', options[0]))[:200],
                    'explanation': str(q.get('explanation', ''))[:1000],
                    'difficulty': 'Intermédiaire',
                    'points': 10
                }).execute()
                inserted += 1
            except Exception as e:
                print(f"      Question insert failed: {e}")
        
        return inserted
    except Exception as e:
        print(f"    AI error: {e}")
        return 0

def process_pdf(pdf_path: Path, subject: str) -> dict:
    """Process ONE PDF with quality checks"""
    # Extract CLEAN text
    clean_text, preview = extract_readable_content(pdf_path)
    
    # Quality check - must have real content
    if not clean_text or len(clean_text) < 200:
        return {'status': 'skip', 'reason': 'too short or empty'}
    
    # Check if it's mostly junk (numbers, symbols, whitespace)
    text_chars = sum(c.isalpha() for c in clean_text[:1000])
    if text_chars < 300:  # At least 300 letters in first 1000 chars
        return {'status': 'skip', 'reason': 'low quality text'}
    
    # Get topic name from filename
    topic_name = pdf_path.stem.replace('-', ' ').replace('_', ' ')
    
    # Check if already exists
    existing = supabase.table('pdf_content')\
        .select('id')\
        .eq('topic_name', topic_name)\
        .eq('subject', subject)\
        .execute()
    
    if existing.data:
        return {'status': 'exists', 'pdf_id': existing.data[0]['id']}
    
    # Insert PDF with CLEAN text
    try:
        result = supabase.table('pdf_content').insert({
            'file_path': str(pdf_path.relative_to(Path('../downloads'))),
            'topic_name': topic_name[:200],
            'subject': subject,
            'raw_text': clean_text[:50000],  # Clean text only
            'processed': False
        }).execute()
        
        pdf_id = result.data[0]['id']
        
        # Generate questions from clean text
        q_count = generate_questions(pdf_id, clean_text, subject, topic_name)
        
        # Mark as processed
        supabase.table('pdf_content')\
            .update({'processed': True})\
            .eq('id', pdf_id)\
            .execute()
        
        return {
            'status': 'success',
            'pdf_id': pdf_id,
            'questions': q_count,
            'text_length': len(clean_text),
            'preview': preview
        }
    except Exception as e:
        return {'status': 'error', 'error': str(e)}

def main():
    print("🚀 QUALITY PDF Processing - Real Lessons Only")
    print("=" * 70)
    
    # Find all PDFs
    all_pdfs = []
    for subject_dir in DOWNLOADS_DIR.iterdir():
        if subject_dir.is_dir() and subject_dir.name in SUBJECT_MAP:
            subject = SUBJECT_MAP[subject_dir.name]
            pdfs = list(subject_dir.rglob('*.pdf'))
            all_pdfs.extend([(pdf, subject) for pdf in pdfs])
            print(f"📁 {subject_dir.name}: {len(pdfs)} PDFs")
    
    print(f"\n📊 Total: {len(all_pdfs)} PDFs")
    print("=" * 70)
    
    stats = {'processed': 0, 'questions': 0, 'skipped': 0, 'errors': 0}
    
    for i, (pdf_path, subject) in enumerate(all_pdfs, 1):
        print(f"\n[{i}/{len(all_pdfs)}] {pdf_path.name[:60]}")
        
        result = process_pdf(pdf_path, subject)
        
        if result['status'] == 'success':
            print(f"  ✅ {result['questions']} Q | {result['text_length']} chars")
            print(f"  📝 Preview: {result['preview'][:100]}...")
            stats['processed'] += 1
            stats['questions'] += result['questions']
        elif result['status'] == 'exists':
            print(f"  ⏭️  Already in database")
            stats['skipped'] += 1
        elif result['status'] == 'skip':
            print(f"  ⚠️  Skipped: {result['reason']}")
            stats['skipped'] += 1
        else:
            print(f"  ❌ {result.get('error', 'unknown')}")
            stats['errors'] += 1
        
        time.sleep(0.3)  # Rate limit
    
    print("\n" + "=" * 70)
    print("✨ Done!")
    print(f"  ✅ Processed: {stats['processed']}")
    print(f"  ❓ Questions: {stats['questions']}")
    print(f"  ⏭️  Skipped: {stats['skipped']}")
    print(f"  ❌ Errors: {stats['errors']}")
    
    # Final counts
    pdfs_count = len(supabase.table('pdf_content').select('id').execute().data)
    q_count = len(supabase.table('generated_questions').select('id').execute().data)
    print(f"\n📊 Database: {pdfs_count} PDFs, {q_count} Questions")
    print("=" * 70)

if __name__ == '__main__':
    main()
