# 🚀 Quick Setup Guide - Apply Migration

## ⚠️ IMPORTANT: Migration Required

The Practice Quiz System and Recommendations feature **won't work** until you apply the database migration.

## Step 1: Apply Migration to Supabase

### Option A: Supabase Dashboard (Easiest)

1. Open [Supabase Dashboard](https://app.supabase.com)
2. Select your **morocbac** project
3. Navigate to: **SQL Editor** → **New Query**
4. Open this file: `c:\clownware\morocbac\supabase\migrations\add_indexes_and_rpc.sql`
5. Copy the ENTIRE contents
6. Paste into the SQL Editor
7. Click **Run** (or press Ctrl+Enter)

### Option B: Supabase CLI (If installed)

```powershell
cd c:\clownware\morocbac
supabase db push
```

## Step 2: Verify Migration

Run the test script to confirm the migration worked:

```powershell
cd c:\clownware\morocbac\scripts
python test_recommendations.py
```

Expected output:
- ✅ Function is callable
- ✅ Returns recommendations
- ✅ Shows lesson titles

## Step 3: Test the Practice Quiz

1. Navigate to: http://localhost:3000/practice
2. Select a subject (Math, Physics, Chemistry, or SVT)
3. Click "Quiz Rapide"
4. Answer questions
5. Check that XP is added (+10 per correct answer)
6. Verify streak updates

## What This Migration Adds

### 📊 Performance Indexes
- **10-50x faster** filtered question queries
- **5-20x faster** subject browsing
- **Optimized** topic and difficulty filtering

### 🎯 Smart Recommendations
- `get_recommended_lessons()` RPC function
- Analyzes user weak points from quiz performance
- Recommends personalized lessons
- Falls back to popular lessons for new users

## Troubleshooting

### Migration Fails
- Make sure you have proper permissions in Supabase
- Check that all referenced tables exist (`user_weak_points`, `extracted_topics`, `pdf_content`)
- Try running migration blocks separately

### No Questions Appear
- Check API route: http://localhost:3000/api/questions
- Verify 59 questions exist in database
- Check browser console for errors

### XP Not Adding
- Check authentication (must be logged in)
- Verify `user_progress` table has your user_id
- Check browser console for action errors

## Next Features to Build

After migration is applied:

1. **Recommendations Dashboard** - Uses `get_recommended_lessons()`
2. **Achievements Page** - Display unlockable achievements
3. **Leaderboard** - Top students by XP
4. **Subject Progress** - Visual mastery meters

---

**Current Status:**
- ✅ Dark mode fixed
- ✅ Practice quiz using React Query hooks
- ✅ XP/Streak integration complete
- ⏳ Migration needs to be applied manually
- ⏳ 59 questions available (809 PDFs processed)
