#!/usr/bin/env python3
"""Quick database status check"""
import sys
sys.path.insert(0, '.')

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
from supabase import create_client

url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')  # Use anon key

print(f"Supabase URL: {url[:50] if url else 'MISSING'}...")
print(f"Anon Key: {'SET' if key else 'MISSING'}")

if not url or not key:
    print("ERROR: Missing environment variables!")
    sys.exit(1)

client = create_client(url, key)

# Check table counts
tables = ['pdf_content', 'generated_questions', 'generated_flashcards', 'extracted_topics']

print("\n=== Table Row Counts ===")
for table in tables:
    try:
        result = client.table(table).select('id', count='exact').limit(1).execute()
        print(f"✓ {table:<25} {result.count:>5} rows")
    except Exception as e:
        print(f"✗ {table:<25} ERROR: {e}")

# Data quality checks
print("\n=== Data Quality Checks ===")
try:
    # Check for empty raw_text in pdf_content
    empty_text = client.table('pdf_content').select('id', count='exact').or_('raw_text.is.null,raw_text.eq.').execute()
    print(f"PDFs with empty text: {empty_text.count}")
    
    # Check processed vs unprocessed
    processed = client.table('pdf_content').select('id', count='exact').eq('processed', True).execute()
    print(f"Processed PDFs: {processed.count}")
except Exception as e:
    print(f"Quality check error: {e}")

# Sample a question
print("\n--- Sample Question ---")
try:
    q = client.table('generated_questions').select('question_text, options, question_type').limit(1).execute()
    if q.data:
        print(f"Type: {q.data[0].get('question_type')}")
        print(f"Text: {q.data[0].get('question_text', '')[:100]}...")
        print(f"Options: {q.data[0].get('options')}")
    else:
        print("No questions found!")
except Exception as e:
    print(f"Error: {e}")

# Sample a flashcard
print("\n--- Sample Flashcard ---")
try:
    f = client.table('generated_flashcards').select('front, back, difficulty').limit(1).execute()
    if f.data:
        card = f.data[0]
        print(f"Front: {card.get('front', '')[:100]}...")
        print(f"Back: {card.get('back', '')[:100]}...")
        print(f"Difficulty: {card.get('difficulty', 'N/A')}")
    else:
        print("No flashcards found!")
except Exception as e:
    print(f"Error: {e}")
