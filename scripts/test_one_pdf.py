#!/usr/bin/env python3
"""Test PDF extraction on ONE file to see what's really happening"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import fitz  # PyMuPDF
from pathlib import Path

# Test with the Oscillations PDF shown in user's screenshot
pdf_path = Path('../downloads/2Bac/PC/الفيزياء والكيمياء – خيار فرنسية علوم فيزيائية/cours-Aspects-energetiques-des-oscillations-mecaniques-2bac-BIOF-Sciences-Mathematiques-A –B-et-Sciences-Physiques-1.pdf')

print("Testing PDF extraction on:")
print(f"  {pdf_path.name}\n")

# Extract with PyMuPDF
doc = fitz.open(pdf_path)
print(f"Pages: {len(doc)}\n")

# Get first page text
page1_text = doc[0].get_text()
print("="*70)
print("RAW TEXT FROM PAGE 1:")
print("="*70)
print(page1_text[:1000])

print("\n" + "="*70)
print("LINE BY LINE (first 30 lines):")
print("="*70)
for i, line in enumerate(page1_text.split('\n')[:30], 1):
    print(f"{i:2}. [{len(line):3} chars] {line}")

doc.close()

# Check if PDF is scanned image
print("\n" + "="*70)
print("CHECKING IF PDF IS IMAGE-BASED (needs OCR):")
print("="*70)
doc = fitz.open(pdf_path)
page = doc[0]
images = page.get_images()
text_blocks = page.get_text("blocks")
print(f"Images on page 1: {len(images)}")
print(f"Text blocks on page 1: {len(text_blocks)}")

if len(images) > 0 and len(text_blocks) < 5:
    print("\n⚠️ WARNING: This looks like a SCANNED PDF (image-based)")
    print("   PyMuPDF can't extract text from images - need OCR!")
else:
    print("\n✅ PDF has extractable text")

doc.close()
