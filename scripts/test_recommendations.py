#!/usr/bin/env python3
"""Test the get_recommended_lessons RPC function"""

from dotenv import load_dotenv
load_dotenv('../.env.local')

import os
import sys
import json
from supabase import create_client

# Initialize
url = os.getenv('NEXT_PUBLIC_SUPABASE_URL')
key = os.getenv('NEXT_PUBLIC_SUPABASE_ANON_KEY')

if not url or not key:
    print("❌ Missing Supabase credentials")
    sys.exit(1)

supabase = create_client(url, key)

print("🧪 Testing get_recommended_lessons RPC Function")
print("=" * 60)

# Test 1: Without user_id (general recommendations)
print("\n📋 Test 1: General Recommendations (No User)")
try:
    result = supabase.rpc('get_recommended_lessons', {
        'p_user_id': None,
        'p_limit': 5
    }).execute()
    
    if result.data:
        print(f"✅ Got {len(result.data)} recommendations")
        for i, rec in enumerate(result.data[:3], 1):
            print(f"\n  {i}. {rec.get('lesson_title', 'N/A')}")
            print(f"     Subject: {rec.get('subject_id', 'N/A')}")
            print(f"     Reason: {rec.get('recommendation_reason', 'N/A')}")
    else:
        print("⚠️  No recommendations returned")
except Exception as e:
    print(f"❌ Error: {e}")

# Test 2: Check if function exists
print("\n\n🔍 Test 2: Verify Function Exists")
try:
    # Try to call with minimal params
    result = supabase.rpc('get_recommended_lessons', {}).execute()
    print(f"✅ Function is callable")
    print(f"   Returned {len(result.data) if result.data else 0} results")
except Exception as e:
    error_msg = str(e)
    if 'could not find' in error_msg.lower() or 'pgrst202' in error_msg.lower():
        print(f"❌ Function not found in database")
        print(f"\n⚠️  ACTION REQUIRED:")
        print(f"   1. Open Supabase SQL Editor")
        print(f"   2. Run: supabase/migrations/add_indexes_and_rpc.sql")
    else:
        print(f"❌ Error: {e}")

# Test 3: Get user with weak points
print("\n\n👤 Test 3: Find User with Weak Points")
try:
    weak_points = supabase.table('user_weak_points').select('user_id, topic_id, wrong_count, correct_count').limit(5).execute()
    
    if weak_points.data and len(weak_points.data) > 0:
        # Get user with most weak points
        user_id = weak_points.data[0]['user_id']
        print(f"✅ Found user with weak points: {user_id}")
        
        # Test personalized recommendations
        print(f"\n📊 Test 4: Personalized Recommendations for User")
        result = supabase.rpc('get_recommended_lessons', {
            'p_user_id': user_id,
            'p_limit': 5
        }).execute()
        
        if result.data:
            print(f"✅ Got {len(result.data)} personalized recommendations")
            for i, rec in enumerate(result.data[:3], 1):
                print(f"\n  {i}. {rec.get('lesson_title', 'N/A')}")
                print(f"     Weakness Score: {rec.get('weakness_score', 0):.1f}%")
                print(f"     Reason: {rec.get('recommendation_reason', 'N/A')}")
        else:
            print("⚠️  No personalized recommendations (falling back to general)")
    else:
        print("⚠️  No users with weak points found in database")
        print("   This is normal for a new system")
except Exception as e:
    print(f"❌ Error: {e}")

print("\n" + "=" * 60)
print("✅ Test Complete")
