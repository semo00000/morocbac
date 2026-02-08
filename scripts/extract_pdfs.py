"""
PDF Content Extraction Pipeline
Extracts text from PDF files and uploads to Supabase
"""

import os
import re
import sys
from pathlib import Path
from urllib.parse import quote

import pymupdf  # PyMuPDF
from dotenv import load_dotenv
from supabase import create_client
from tqdm import tqdm

# Load environment variables
load_dotenv(Path(__file__).parent.parent / ".env.local")

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Error: Missing SUPABASE_URL or SUPABASE_KEY in .env.local")
    sys.exit(1)

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Base downloads directory
DOWNLOADS_DIR = Path(__file__).parent.parent / "downloads"


def parse_filename(file_path: Path) -> dict:
    """Extract metadata from PDF filename and path."""
    relative_path = file_path.relative_to(DOWNLOADS_DIR)
    parts = list(relative_path.parts)
    
    # Get grade (1Bac or 2Bac)
    grade = parts[0] if parts else "unknown"
    
    # Get subject from directory structure
    subject = parts[1] if len(parts) > 1 else "unknown"
    
    filename = file_path.stem.lower()
    
    # Determine content type from filename patterns
    if filename.startswith("cours") or "cours" in filename:
        content_type = "cours"
    elif filename.startswith("exercices") or "exercice" in filename:
        content_type = "exercices"
    elif filename.startswith("resume") or "résumé" in filename or "resume" in filename:
        content_type = "resume"
    else:
        content_type = "other"
    
    # Try to extract topic name from filename
    # Pattern: cours-Topic-Name-2bac-BIOF...
    topic_match = re.search(r'^(?:cours|exercices|resume)-(.+?)(?:-2bac|-1bac|$)', filename, re.IGNORECASE)
    topic_name = topic_match.group(1).replace("-", " ").title() if topic_match else None
    
    return {
        "grade": grade,
        "subject": subject,
        "content_type": content_type,
        "topic_name": topic_name,
    }


def extract_text_from_pdf(pdf_path: Path) -> tuple[str, int]:
    """Extract text content from a PDF file."""
    try:
        doc = pymupdf.open(pdf_path)
        text_content = []
        
        for page in doc:
            text = page.get_text()
            if text.strip():
                text_content.append(text)
        
        page_count = len(doc)
        doc.close()
        
        # Sanitize text: remove null bytes and other problematic characters
        full_text = "\n\n".join(text_content)
        full_text = full_text.replace('\x00', '')  # Remove null bytes
        full_text = ''.join(char for char in full_text if ord(char) >= 32 or char in '\n\r\t')
        
        return full_text, page_count
    except Exception as e:
        print(f"Error extracting {pdf_path}: {e}")
        return "", 0


def process_pdf(pdf_path: Path) -> dict | None:
    """Process a single PDF and prepare data for upload."""
    metadata = parse_filename(pdf_path)
    text, page_count = extract_text_from_pdf(pdf_path)
    
    if not text:
        return None
    
    relative_path = str(pdf_path.relative_to(DOWNLOADS_DIR))
    
    return {
        "file_path": relative_path,
        "grade": metadata["grade"],
        "subject": metadata["subject"],
        "content_type": metadata["content_type"],
        "topic_name": metadata["topic_name"],
        "raw_text": text[:100000],  # Limit text size
        "page_count": page_count,
        "file_size_bytes": pdf_path.stat().st_size,
        "language": "fr",
        "processed": False,
    }


def get_all_pdfs(directory: Path) -> list[Path]:
    """Recursively find all PDF files."""
    return list(directory.glob("**/*.pdf"))


def upload_to_supabase(data: dict) -> bool:
    """Upload extracted content to Supabase."""
    try:
        result = supabase.table("pdf_content").upsert(
            data,
            on_conflict="file_path"
        ).execute()
        return True
    except Exception as e:
        print(f"Upload error for {data['file_path']}: {e}")
        return False


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description="Extract PDF content and upload to Supabase")
    parser.add_argument("--test", action="store_true", help="Process only 5 PDFs for testing")
    parser.add_argument("--grade", choices=["1Bac", "2Bac"], help="Process only specific grade")
    parser.add_argument("--dry-run", action="store_true", help="Don't upload, just show what would be processed")
    args = parser.parse_args()
    
    print("🔍 Finding PDF files...")
    
    search_dir = DOWNLOADS_DIR
    if args.grade:
        search_dir = DOWNLOADS_DIR / args.grade
    
    pdf_files = get_all_pdfs(search_dir)
    
    if args.test:
        pdf_files = pdf_files[:5]
    
    print(f"📚 Found {len(pdf_files)} PDFs to process")
    
    success_count = 0
    error_count = 0
    
    for pdf_path in tqdm(pdf_files, desc="Processing PDFs"):
        data = process_pdf(pdf_path)
        
        if data is None:
            error_count += 1
            continue
        
        if args.dry_run:
            print(f"Would upload: {data['file_path']} ({data['content_type']}, {data['topic_name']})")
            success_count += 1
            continue
        
        if upload_to_supabase(data):
            success_count += 1
        else:
            error_count += 1
    
    print(f"\n✅ Successfully processed: {success_count}")
    print(f"❌ Errors: {error_count}")


if __name__ == "__main__":
    main()
