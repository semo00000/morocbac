"""
Run SQL migration against Supabase using the REST API
"""
import os
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client

# Load environment
load_dotenv(Path(__file__).parent.parent / ".env.local")

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Missing SUPABASE_URL or SUPABASE_KEY in .env.local")
    exit(1)

print(f"🔗 Connecting to: {SUPABASE_URL}")

# Read SQL file
sql_path = Path(__file__).parent.parent / "supabase" / "content_schema.sql"
with open(sql_path, 'r', encoding='utf-8') as f:
    sql_content = f.read()

# Split into individual statements
statements = [s.strip() for s in sql_content.split(';') if s.strip() and not s.strip().startswith('--')]

print(f"📝 Found {len(statements)} SQL statements to execute")

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Execute via RPC (requires a function) - or we use raw postgrest
# Actually we need to use the postgres connection directly
# Let's try creating tables one by one via the REST API

print("\n⚠️  The Supabase Python client doesn't support raw SQL execution.")
print("📋 Please run the SQL manually in Supabase Dashboard:")
print(f"\n   1. Go to {SUPABASE_URL.replace('.supabase.co', '.supabase.co/project/default/sql')}")
print("   2. Copy the contents of: supabase/content_schema.sql")
print("   3. Paste and click 'Run'\n")
print("Or use the Supabase CLI with: npx supabase db push")
