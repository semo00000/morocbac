#!/usr/bin/env python3
"""Seed comprehensive sample MCQs and Flashcards for all subjects"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
from supabase import create_client

url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
client = create_client(url, key)

# Get PDF IDs by subject
def get_pdf_id(subject_pattern):
    result = client.table('pdf_content').select('id').ilike('subject', f'%{subject_pattern}%').limit(1).execute()
    return result.data[0]['id'] if result.data else None

math_id = get_pdf_id('math')
phys_id = get_pdf_id('phys')
chim_id = get_pdf_id('chim')
svt_id = get_pdf_id('svt')

print(f"PDF IDs: math={math_id}, phys={phys_id}, chim={chim_id}, svt={svt_id}")

# Comprehensive MCQ Questions
mcq_questions = [
    # Math - Derivatives
    {"pdf_content_id": math_id, "question_text": "Quelle est la dérivée de f(x) = x³?", "question_type": "mcq", "options": ["3x²", "x³", "3x", "x²"], "correct_answer": "3x²", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "La dérivée de sin(x) est:", "question_type": "mcq", "options": ["cos(x)", "-sin(x)", "-cos(x)", "tan(x)"], "correct_answer": "cos(x)", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "La dérivée de eˣ est:", "question_type": "mcq", "options": ["eˣ", "xeˣ⁻¹", "ln(x)", "1/x"], "correct_answer": "eˣ", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "Si f(x) = ln(x), alors f'(x) =", "question_type": "mcq", "options": ["1/x", "x", "ln(x)", "eˣ"], "correct_answer": "1/x", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "La dérivée de cos(x) est:", "question_type": "mcq", "options": ["-sin(x)", "sin(x)", "cos(x)", "-cos(x)"], "correct_answer": "-sin(x)", "difficulty": "Facile", "points": 1},
    # Math - Limits
    {"pdf_content_id": math_id, "question_text": "lim(x→0) sin(x)/x =", "question_type": "mcq", "options": ["1", "0", "∞", "-1"], "correct_answer": "1", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": math_id, "question_text": "lim(x→+∞) 1/x =", "question_type": "mcq", "options": ["0", "1", "+∞", "-∞"], "correct_answer": "0", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "lim(x→0) (1-cos(x))/x² =", "question_type": "mcq", "options": ["1/2", "1", "0", "2"], "correct_answer": "1/2", "difficulty": "Avancé", "points": 3},
    # Math - Integrals
    {"pdf_content_id": math_id, "question_text": "∫x dx =", "question_type": "mcq", "options": ["x²/2 + C", "x + C", "x²", "2x"], "correct_answer": "x²/2 + C", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "∫cos(x) dx =", "question_type": "mcq", "options": ["sin(x) + C", "-sin(x) + C", "cos(x) + C", "tan(x) + C"], "correct_answer": "sin(x) + C", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": math_id, "question_text": "∫1/x dx =", "question_type": "mcq", "options": ["ln|x| + C", "1/x² + C", "x + C", "-1/x² + C"], "correct_answer": "ln|x| + C", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": math_id, "question_text": "∫eˣ dx =", "question_type": "mcq", "options": ["eˣ + C", "xeˣ + C", "eˣ/x + C", "ln(eˣ) + C"], "correct_answer": "eˣ + C", "difficulty": "Facile", "points": 1},
    # Physics - Mechanics
    {"pdf_content_id": phys_id, "question_text": "La deuxième loi de Newton s'écrit:", "question_type": "mcq", "options": ["F = ma", "E = mc²", "P = mv", "W = Fd"], "correct_answer": "F = ma", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": phys_id, "question_text": "L'énergie cinétique se calcule par:", "question_type": "mcq", "options": ["Ec = ½mv²", "Ec = mv", "Ec = mgh", "Ec = ½kx²"], "correct_answer": "Ec = ½mv²", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": phys_id, "question_text": "L'énergie potentielle de pesanteur est:", "question_type": "mcq", "options": ["Ep = mgh", "Ep = ½mv²", "Ep = mg", "Ep = ½kx²"], "correct_answer": "Ep = mgh", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": phys_id, "question_text": "La quantité de mouvement est:", "question_type": "mcq", "options": ["p = mv", "p = ma", "p = mgh", "p = F.t"], "correct_answer": "p = mv", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": phys_id, "question_text": "L'accélération de la pesanteur g vaut environ:", "question_type": "mcq", "options": ["10 m/s²", "1 m/s²", "100 m/s²", "1000 m/s²"], "correct_answer": "10 m/s²", "difficulty": "Facile", "points": 1},
    # Physics - Electricity
    {"pdf_content_id": phys_id, "question_text": "La loi d'Ohm s'écrit:", "question_type": "mcq", "options": ["U = RI", "P = UI", "E = mc²", "F = ma"], "correct_answer": "U = RI", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": phys_id, "question_text": "La puissance électrique se calcule par:", "question_type": "mcq", "options": ["P = UI", "P = RI²", "P = U²/R", "Toutes les réponses"], "correct_answer": "Toutes les réponses", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": phys_id, "question_text": "L'unité de la capacité électrique est:", "question_type": "mcq", "options": ["Farad (F)", "Ohm (Ω)", "Henry (H)", "Volt (V)"], "correct_answer": "Farad (F)", "difficulty": "Intermédiaire", "points": 2},
    # Chemistry - Acid-Base
    {"pdf_content_id": chim_id, "question_text": "Le pH d'une solution acide est:", "question_type": "mcq", "options": ["Inférieur à 7", "Égal à 7", "Supérieur à 7", "Toujours 0"], "correct_answer": "Inférieur à 7", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": chim_id, "question_text": "Le pH se définit par:", "question_type": "mcq", "options": ["pH = -log[H₃O⁺]", "pH = log[H₃O⁺]", "pH = [H₃O⁺]", "pH = 14 - pOH"], "correct_answer": "pH = -log[H₃O⁺]", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": chim_id, "question_text": "Une solution neutre a un pH de:", "question_type": "mcq", "options": ["7", "0", "14", "1"], "correct_answer": "7", "difficulty": "Facile", "points": 1},
    # Chemistry - Oxidation-Reduction
    {"pdf_content_id": chim_id, "question_text": "L'oxydant est l'espèce qui:", "question_type": "mcq", "options": ["Gagne des électrons", "Perd des électrons", "Gagne des protons", "Perd des protons"], "correct_answer": "Gagne des électrons", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": chim_id, "question_text": "Le réducteur est l'espèce qui:", "question_type": "mcq", "options": ["Perd des électrons", "Gagne des électrons", "Gagne des protons", "Perd des protons"], "correct_answer": "Perd des électrons", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": chim_id, "question_text": "Dans une pile, la réaction spontanée est:", "question_type": "mcq", "options": ["Oxydoréduction", "Neutralisation", "Précipitation", "Combustion"], "correct_answer": "Oxydoréduction", "difficulty": "Intermédiaire", "points": 2},
    # SVT - Genetics
    {"pdf_content_id": svt_id, "question_text": "L'ADN est composé de:", "question_type": "mcq", "options": ["Nucléotides", "Acides aminés", "Glucides", "Lipides"], "correct_answer": "Nucléotides", "difficulty": "Facile", "points": 1},
    {"pdf_content_id": svt_id, "question_text": "Les bases azotées de l'ADN sont:", "question_type": "mcq", "options": ["A, T, G, C", "A, U, G, C", "A, T, G, U", "A, C, G, U"], "correct_answer": "A, T, G, C", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": svt_id, "question_text": "Un codon est composé de:", "question_type": "mcq", "options": ["3 nucléotides", "2 nucléotides", "4 nucléotides", "1 nucléotide"], "correct_answer": "3 nucléotides", "difficulty": "Intermédiaire", "points": 2},
    {"pdf_content_id": svt_id, "question_text": "La mitose produit:", "question_type": "mcq", "options": ["2 cellules identiques", "4 cellules identiques", "2 cellules différentes", "4 cellules différentes"], "correct_answer": "2 cellules identiques", "difficulty": "Intermédiaire", "points": 2},
]

# Comprehensive Flashcards
flashcards = [
    # Math - Derivatives
    {"pdf_content_id": math_id, "front": "Dérivée de xⁿ", "back": "n·xⁿ⁻¹", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "Dérivée de sin(x)", "back": "cos(x)", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "Dérivée de cos(x)", "back": "-sin(x)", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "Dérivée de tan(x)", "back": "1/cos²(x) = 1 + tan²(x)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": math_id, "front": "Dérivée de eˣ", "back": "eˣ", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "Dérivée de ln(x)", "back": "1/x", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "Dérivée de √x", "back": "1/(2√x)", "difficulty": "Facile"},
    # Math - Limits
    {"pdf_content_id": math_id, "front": "lim(x→0) sin(x)/x", "back": "1", "difficulty": "Intermédiaire"},
    {"pdf_content_id": math_id, "front": "lim(x→0) (1-cos(x))/x²", "back": "1/2", "difficulty": "Avancé"},
    {"pdf_content_id": math_id, "front": "lim(x→0) tan(x)/x", "back": "1", "difficulty": "Intermédiaire"},
    {"pdf_content_id": math_id, "front": "lim(x→+∞) (1+1/x)ˣ", "back": "e", "difficulty": "Avancé"},
    # Math - Integrals
    {"pdf_content_id": math_id, "front": "∫xⁿ dx (n≠-1)", "back": "xⁿ⁺¹/(n+1) + C", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "∫sin(x) dx", "back": "-cos(x) + C", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "∫cos(x) dx", "back": "sin(x) + C", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "∫1/x dx", "back": "ln|x| + C", "difficulty": "Facile"},
    {"pdf_content_id": math_id, "front": "∫eˣ dx", "back": "eˣ + C", "difficulty": "Facile"},
    # Physics
    {"pdf_content_id": phys_id, "front": "Deuxième loi de Newton", "back": "ΣF = ma", "difficulty": "Facile"},
    {"pdf_content_id": phys_id, "front": "Énergie cinétique", "back": "Ec = ½mv²", "difficulty": "Facile"},
    {"pdf_content_id": phys_id, "front": "Énergie potentielle de pesanteur", "back": "Ep = mgh", "difficulty": "Facile"},
    {"pdf_content_id": phys_id, "front": "Quantité de mouvement", "back": "p = mv", "difficulty": "Facile"},
    {"pdf_content_id": phys_id, "front": "Loi d'Ohm", "back": "U = RI", "difficulty": "Facile"},
    {"pdf_content_id": phys_id, "front": "Puissance électrique", "back": "P = UI = RI² = U²/R", "difficulty": "Intermédiaire"},
    {"pdf_content_id": phys_id, "front": "Énergie d'un condensateur", "back": "E = ½CU²", "difficulty": "Intermédiaire"},
    {"pdf_content_id": phys_id, "front": "Période d'un pendule simple", "back": "T = 2π√(L/g)", "difficulty": "Intermédiaire"},
    # Chemistry
    {"pdf_content_id": chim_id, "front": "Définition du pH", "back": "pH = -log[H₃O⁺]", "difficulty": "Intermédiaire"},
    {"pdf_content_id": chim_id, "front": "Relation pH + pOH", "back": "pH + pOH = 14 (à 25°C)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": chim_id, "front": "Oxydant", "back": "Espèce qui gagne des électrons (est réduite)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": chim_id, "front": "Réducteur", "back": "Espèce qui perd des électrons (est oxydée)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": chim_id, "front": "Nombre d'Avogadro", "back": "NA = 6,02 × 10²³ mol⁻¹", "difficulty": "Facile"},
    {"pdf_content_id": chim_id, "front": "Équation d'état des gaz parfaits", "back": "PV = nRT", "difficulty": "Intermédiaire"},
    # SVT
    {"pdf_content_id": svt_id, "front": "Bases complémentaires ADN", "back": "A-T et G-C", "difficulty": "Facile"},
    {"pdf_content_id": svt_id, "front": "Bases de l'ARN", "back": "A, U, G, C (U remplace T)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": svt_id, "front": "Structure de l'ADN", "back": "Double hélice antiparallèle", "difficulty": "Facile"},
    {"pdf_content_id": svt_id, "front": "Résultat de la mitose", "back": "2 cellules filles identiques à la cellule mère", "difficulty": "Facile"},
    {"pdf_content_id": svt_id, "front": "Résultat de la méiose", "back": "4 cellules haploïdes (gamètes)", "difficulty": "Intermédiaire"},
    {"pdf_content_id": svt_id, "front": "Photosynthèse (équation)", "back": "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", "difficulty": "Intermédiaire"},
    {"pdf_content_id": svt_id, "front": "Respiration cellulaire", "back": "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP", "difficulty": "Intermédiaire"},
]

print("📝 Inserting MCQ questions...")
inserted_mcq = 0
for q in mcq_questions:
    if q['pdf_content_id']:
        try:
            client.table('generated_questions').insert(q).execute()
            inserted_mcq += 1
        except Exception as e:
            pass  # Skip duplicates
print(f"  ✓ Inserted {inserted_mcq} MCQs")

print("\n🃏 Inserting flashcards...")
inserted_fc = 0
for f in flashcards:
    if f['pdf_content_id']:
        try:
            client.table('generated_flashcards').insert(f).execute()
            inserted_fc += 1
        except Exception as e:
            pass  # Skip duplicates
print(f"  ✓ Inserted {inserted_fc} flashcards")

# Show totals
q_count = client.table('generated_questions').select('id').execute()
f_count = client.table('generated_flashcards').select('id').execute()
print(f"\n📊 Database totals:")
print(f"   Total MCQs: {len(q_count.data)}")
print(f"   Total Flashcards: {len(f_count.data)}")
