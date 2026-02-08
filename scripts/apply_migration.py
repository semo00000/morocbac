#!/usr/bin/env python3
"""Apply database migration to Supabase"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import sys
from pathlib import Path
from supabase import create_client

# Initialize Supabase client
url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
# Try service role key first, fall back to anon key
key = os.getenv('SUPABASE_SERVICE_ROLE_KEY') or os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

if not url or not key:
    print("❌ ERROR: Missing Supabase credentials in .env.local")
    sys.exit(1)

client = create_client(url, key)

# Read migration file
migration_file = Path(__file__).parent.parent / 'supabase' / 'migrations' / 'add_indexes_and_rpc.sql'

if not migration_file.exists():
    print(f"❌ Migration file not found: {migration_file}")
    sys.exit(1)

print(f"📄 Reading migration: {migration_file.name}")
sql_content = migration_file.read_text(encoding='utf-8')

# Split into individual statements (basic approach)
# Skip comments and empty lines
statements = []
current_statement = []
in_function = False

for line in sql_content.split('\n'):
    stripped = line.strip()
    
    # Skip pure comment lines and empty lines
    if stripped.startswith('--') or not stripped:
        continue
    
    # Track function definitions (they can contain ;)
    if 'CREATE OR REPLACE FUNCTION' in line or 'CREATE FUNCTION' in line:
        in_function = True
    
    current_statement.append(line)
    
    # End of statement (but not inside function body)
    if stripped.endswith(';'):
        if in_function and '$$;' in stripped:
            in_function = False
        
        if not in_function:
            statements.append('\n'.join(current_statement))
            current_statement = []

print(f"\n🚀 Executing {len(statements)} SQL statements...\n")

success_count = 0
error_count = 0

for i, statement in enumerate(statements, 1):
    # Get first line for preview
    preview = statement.split('\n')[0][:60]
    print(f"[{i}/{len(statements)}] {preview}...", end=' ')
    
    try:
        # Execute via RPC or direct SQL (Supabase doesn't expose direct SQL)
        # We'll use PostgREST which doesn't support DDL
        # For production, this should be run via Supabase CLI or SQL Editor
        print("⚠️  SKIP (Use Supabase SQL Editor for DDL)")
        
    except Exception as e:
        print(f"❌ ERROR: {e}")
        error_count += 1

print(f"\n{'='*60}")
print(f"⚠️  NOTE: This migration contains DDL statements (CREATE INDEX, CREATE FUNCTION)")
print(f"   These must be run via Supabase SQL Editor or CLI.")
print(f"\n📋 To apply this migration:")
print(f"   1. Go to Supabase Dashboard → SQL Editor")
print(f"   2. Copy contents from: {migration_file}")
print(f"   3. Execute the SQL")
print(f"\n   OR use Supabase CLI:")
print(f"   supabase db push")
