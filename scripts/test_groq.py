#!/usr/bin/env python3
"""Test Groq API connectivity and content generation"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import json
from groq import Groq

groq_key = os.getenv('GROQ_API_KEY')
print(f"Groq API Key: {'SET' if groq_key else 'MISSING'}")

if not groq_key:
    print("No API key found!")
    exit(1)

groq = Groq(api_key=groq_key)

# Simple test
print("\nTesting Groq API...")
try:
    response = groq.chat.completions.create(
        model='llama-3.1-8b-instant',
        messages=[{
            'role': 'user', 
            'content': 'Generate 2 math flashcards as JSON array: [{"front": "...", "back": "..."}]. Only JSON, no other text.'
        }],
        temperature=0.3,
        max_tokens=500
    )
    
    text = response.choices[0].message.content
    print(f"Response length: {len(text)} chars")
    print(f"Response: {text[:500]}")
    
    # Try to parse JSON
    if '```' in text:
        text = text.split('```')[1].split('```')[0]
        if text.startswith('json'):
            text = text[4:]
    
    try:
        data = json.loads(text.strip())
        print(f"\nParsed successfully: {len(data)} items")
    except:
        print("\nCould not parse as JSON")

except Exception as e:
    print(f"Error: {e}")
