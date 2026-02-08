#!/usr/bin/env python3
"""Seed database with sample MCQ questions and flashcards for demo"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import json
from supabase import create_client

url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

client = create_client(url, key)

# Get a sample PDF content ID to link to
pdf = client.table('pdf_content').select('id').limit(1).execute()
pdf_id = pdf.data[0]['id'] if pdf.data else None

if not pdf_id:
    print("No PDF content found! Run extract_pdfs.py first.")
    exit(1)

print(f"Using PDF ID: {pdf_id}")

# Sample MCQ Questions (question_type is lowercase 'mcq')
mcq_questions = [
    {
        "pdf_content_id": pdf_id,
        "question_text": "Quelle est la dérivée de f(x) = x²?",
        "question_type": "mcq",
        "options": ["2x", "x²", "2x²", "x/2"],
        "correct_answer": "2x",
        "solution_steps": ["La dérivée de x^n est n*x^(n-1)", "Pour x², n=2, donc 2*x^(2-1) = 2x"],
        "difficulty": "Facile",
        "points": 1
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "Quelle est la limite de (sin x)/x quand x → 0?",
        "question_type": "mcq",
        "options": ["0", "1", "∞", "-1"],
        "correct_answer": "1",
        "solution_steps": ["C'est une limite remarquable", "lim(x→0) sin(x)/x = 1"],
        "difficulty": "Intermédiaire",
        "points": 2
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "Si f'(x) > 0 sur un intervalle I, alors f est:",
        "question_type": "mcq",
        "options": ["Décroissante sur I", "Croissante sur I", "Constante sur I", "Non définie sur I"],
        "correct_answer": "Croissante sur I",
        "solution_steps": ["Une fonction est croissante sur un intervalle si et seulement si sa dérivée est positive sur cet intervalle"],
        "difficulty": "Facile",
        "points": 1
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "L'intégrale de 1/x est:",
        "question_type": "mcq",
        "options": ["ln|x| + C", "1/x² + C", "x + C", "-1/x² + C"],
        "correct_answer": "ln|x| + C",
        "solution_steps": ["L'intégrale de 1/x est ln|x| + C", "C est la constante d'intégration"],
        "difficulty": "Intermédiaire",
        "points": 2
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "La deuxième loi de Newton s'écrit:",
        "question_type": "mcq",
        "options": ["F = ma", "E = mc²", "P = mv", "W = Fd"],
        "correct_answer": "F = ma",
        "solution_steps": ["La deuxième loi de Newton établit que ΣF = ma"],
        "difficulty": "Facile",
        "points": 1
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "Quelle est la formule de l'énergie cinétique?",
        "question_type": "mcq",
        "options": ["Ec = ½mv²", "Ec = mv", "Ec = mgh", "Ec = ½kx²"],
        "correct_answer": "Ec = ½mv²",
        "solution_steps": ["L'énergie cinétique est Ec = ½mv²", "m est la masse et v la vitesse"],
        "difficulty": "Facile",
        "points": 1
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "Dans une réaction d'oxydoréduction, l'oxydant:",
        "question_type": "mcq",
        "options": ["Gagne des électrons", "Perd des électrons", "Gagne des protons", "Perd des protons"],
        "correct_answer": "Gagne des électrons",
        "solution_steps": ["L'oxydant gagne des électrons (il est réduit)", "Le réducteur perd des électrons (il est oxydé)"],
        "difficulty": "Intermédiaire",
        "points": 2
    },
    {
        "pdf_content_id": pdf_id,
        "question_text": "Le pH d'une solution acide est:",
        "question_type": "mcq",
        "options": ["Inférieur à 7", "Égal à 7", "Supérieur à 7", "Toujours égal à 0"],
        "correct_answer": "Inférieur à 7",
        "solution_steps": ["Solution acide: pH < 7", "Solution neutre: pH = 7", "Solution basique: pH > 7"],
        "difficulty": "Facile",
        "points": 1
    },
]

# Sample Flashcards (use 'front' and 'back' columns)
flashcards = [
    {"pdf_content_id": pdf_id, "front": "Dérivée de sin(x)", "back": "cos(x)", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Dérivée de cos(x)", "back": "-sin(x)", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Dérivée de eˣ", "back": "eˣ", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Dérivée de ln(x)", "back": "1/x", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Formule énergie cinétique", "back": "Ec = ½mv²", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Formule énergie potentielle", "back": "Ep = mgh", "difficulty": "Facile"},
    {"pdf_content_id": pdf_id, "front": "Deuxième loi de Newton", "back": "ΣF = ma", "difficulty": "Intermédiaire"},
    {"pdf_content_id": pdf_id, "front": "Définition du pH", "back": "pH = -log[H₃O⁺]", "difficulty": "Intermédiaire"},
    {"pdf_content_id": pdf_id, "front": "Qu'est-ce qu'un oxydant?", "back": "Espèce qui gagne des électrons", "difficulty": "Intermédiaire"},
    {"pdf_content_id": pdf_id, "front": "Limite de sin(x)/x quand x→0", "back": "1", "difficulty": "Intermédiaire"},
]

# Insert MCQ questions
print("\n📝 Inserting MCQ questions...")
for q in mcq_questions:
    try:
        client.table('generated_questions').insert(q).execute()
        print(f"  ✓ {q['question_text'][:50]}...")
    except Exception as e:
        print(f"  ✗ Error: {e}")

# Insert flashcards
print("\n🃏 Inserting flashcards...")
for f in flashcards:
    try:
        client.table('generated_flashcards').insert(f).execute()
        print(f"  ✓ {f['front']}")
    except Exception as e:
        print(f"  ✗ Error: {e}")

print("\n✅ Seed data inserted!")

# Verify
result = client.table('generated_questions').select('id').eq('question_type', 'mcq').execute()
print(f"MCQ questions in DB: {len(result.data)}")

result2 = client.table('generated_flashcards').select('id').execute()
print(f"Flashcards in DB: {len(result2.data)}")
