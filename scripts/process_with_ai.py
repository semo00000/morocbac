"""
AI Processing Pipeline
Uses Groq to process extracted PDF content and generate questions/flashcards
"""

import os
import sys
import json
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client
from groq import Groq
from tqdm import tqdm

# Load environment variables
load_dotenv(Path(__file__).parent.parent / ".env.local")

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Error: Missing SUPABASE_URL or SUPABASE_KEY")
    sys.exit(1)

if not GROQ_API_KEY:
    print("Error: Missing GROQ_API_KEY")
    sys.exit(1)

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
groq = Groq(api_key=GROQ_API_KEY)

MODEL = "llama-3.3-70b-versatile"


def extract_topic_metadata(content: str, topic_name: str) -> dict:
    """Use AI to extract key concepts and metadata from lesson content."""
    prompt = f"""Analyze this Moroccan BAC lesson content and extract metadata.
Topic: {topic_name or "Unknown"}

Content (first 3000 chars):
{content[:3000]}

Return JSON with:
{{
  "topic_name": "cleaned topic name in French",
  "key_concepts": ["concept1", "concept2", ...],
  "difficulty_level": "Facile|Intermédiaire|Avancé",
  "summary": "2-3 sentence summary in French",
  "formulas": ["formula1", "formula2"] or null,
  "related_topics": ["related1", "related2"]
}}

IMPORTANT: Return ONLY valid JSON, no markdown."""

    try:
        response = groq.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=1000,
        )
        result = response.choices[0].message.content.strip()
        # Clean potential markdown
        if result.startswith("```"):
            result = result.split("```")[1]
            if result.startswith("json"):
                result = result[4:]
        return json.loads(result)
    except Exception as e:
        print(f"Error extracting metadata: {e}")
        return None


def generate_questions_from_exercises(content: str, topic_name: str) -> list[dict]:
    """Use AI to parse exercises and generate structured questions."""
    prompt = f"""Tu es un assistant spécialisé dans les exercices du BAC marocain.

Analyse ce contenu d'exercices et génère des questions structurées:
Topic: {topic_name or "Unknown"}

Contenu:
{content[:4000]}

Génère 3-5 questions en JSON. Pour chaque question:
{{
  "questions": [
    {{
      "question_text": "La question en français",
      "question_type": "mcq|open|calculation",
      "options": ["A", "B", "C", "D"] ou null si pas MCQ,
      "correct_answer": "réponse correcte",
      "solution_steps": ["étape 1", "étape 2"] ou null,
      "difficulty": "Facile|Intermédiaire|Avancé",
      "points": 1-4
    }}
  ]
}}

IMPORTANT: 
- Mélange les types de questions (MCQ, open, calculation)
- Retourne UNIQUEMENT du JSON valide"""

    try:
        response = groq.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=2000,
        )
        result = response.choices[0].message.content.strip()
        if result.startswith("```"):
            result = result.split("```")[1]
            if result.startswith("json"):
                result = result[4:]
        data = json.loads(result)
        return data.get("questions", [])
    except Exception as e:
        print(f"Error generating questions: {e}")
        return []


def generate_flashcards_from_resume(content: str, topic_name: str) -> list[dict]:
    """Use AI to create flashcards from résumé content."""
    prompt = f"""Tu es un assistant pour créer des flashcards du BAC marocain.

Crée des flashcards à partir de ce résumé:
Topic: {topic_name or "Unknown"}

Contenu:
{content[:3000]}

Génère 5-8 flashcards en JSON:
{{
  "flashcards": [
    {{
      "front": "Question ou concept",
      "back": "Réponse ou définition",
      "difficulty": "Facile|Intermédiaire|Avancé"
    }}
  ]
}}

IMPORTANT: Retourne UNIQUEMENT du JSON valide"""

    try:
        response = groq.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=1500,
        )
        result = response.choices[0].message.content.strip()
        if result.startswith("```"):
            result = result.split("```")[1]
            if result.startswith("json"):
                result = result[4:]
        data = json.loads(result)
        return data.get("flashcards", [])
    except Exception as e:
        print(f"Error generating flashcards: {e}")
        return []


def process_content(pdf_content: dict) -> None:
    """Process a single PDF content record with AI."""
    content_id = pdf_content["id"]
    content_type = pdf_content["content_type"]
    raw_text = pdf_content["raw_text"]
    topic_name = pdf_content["topic_name"]
    
    if not raw_text or len(raw_text) < 100:
        return
    
    topic_id = None
    
    # For cours files, extract topic metadata
    if content_type == "cours":
        metadata = extract_topic_metadata(raw_text, topic_name)
        if metadata:
            result = supabase.table("extracted_topics").insert({
                "pdf_content_id": content_id,
                "topic_name": metadata.get("topic_name", topic_name),
                "key_concepts": metadata.get("key_concepts"),
                "summary": metadata.get("summary"),
                "difficulty_level": metadata.get("difficulty_level"),
                "related_topics": metadata.get("related_topics"),
                "formulas": metadata.get("formulas"),
            }).execute()
            if result.data:
                topic_id = result.data[0]["id"]
    
    # For exercices, generate questions
    if content_type == "exercices":
        questions = generate_questions_from_exercises(raw_text, topic_name)
        for q in questions:
            supabase.table("generated_questions").insert({
                "pdf_content_id": content_id,
                "topic_id": topic_id,
                "question_text": q.get("question_text"),
                "question_type": q.get("question_type", "mcq"),
                "options": q.get("options"),
                "correct_answer": q.get("correct_answer"),
                "solution_steps": q.get("solution_steps"),
                "difficulty": q.get("difficulty", "Intermédiaire"),
                "points": q.get("points", 1),
            }).execute()
    
    # For resume, generate flashcards
    if content_type == "resume":
        flashcards = generate_flashcards_from_resume(raw_text, topic_name)
        for fc in flashcards:
            supabase.table("generated_flashcards").insert({
                "pdf_content_id": content_id,
                "topic_id": topic_id,
                "front": fc.get("front"),
                "back": fc.get("back"),
                "difficulty": fc.get("difficulty", "Intermédiaire"),
            }).execute()
    
    # Mark as processed
    supabase.table("pdf_content").update({"processed": True}).eq("id", content_id).execute()


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description="Process PDF content with AI")
    parser.add_argument("--limit", type=int, default=10, help="Max PDFs to process")
    parser.add_argument("--type", choices=["cours", "exercices", "resume"], help="Process only specific type")
    parser.add_argument("--dry-run", action="store_true", help="Show what would be processed")
    args = parser.parse_args()
    
    print("🔍 Fetching unprocessed PDF content...")
    
    query = supabase.table("pdf_content").select("*").eq("processed", False).limit(args.limit)
    
    if args.type:
        query = query.eq("content_type", args.type)
    
    result = query.execute()
    records = result.data
    
    print(f"📚 Found {len(records)} unprocessed PDFs")
    
    if args.dry_run:
        for r in records:
            print(f"Would process: {r['file_path']} ({r['content_type']})")
        return
    
    for record in tqdm(records, desc="AI Processing"):
        process_content(record)
    
    print("\n✅ Processing complete!")


if __name__ == "__main__":
    main()
