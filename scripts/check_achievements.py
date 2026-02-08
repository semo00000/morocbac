
from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import sys
from supabase import create_client

# Initialize
url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

if not url or not key:
    print("Error: Supabase credentials not found in env")
    sys.exit(1)

supabase = create_client(url, key)

print("Checking achievements table...")

try:
    response = supabase.table("achievements").select("*").execute()
    achievements = response.data
    
    print(f"Found {len(achievements)} achievements.")
    
    if len(achievements) > 0:
        print("\nExisting Achievements:")
        for a in achievements:
            print(f"- {a['title']} ({a['category']}): {a['xp_reward']} XP")
    else:
        print("\n⚠️ No achievements found. You should seed the database.")
        
except Exception as e:
    print(f"Error querying Supabase: {e}")
