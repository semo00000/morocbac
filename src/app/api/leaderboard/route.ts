import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { searchParams } = new URL(request.url);
        const period = searchParams.get('period') || 'week';
        const limit = parseInt(searchParams.get('limit') || '50');

        // Get leaderboard
        const { data: leaderboard, error } = await supabase
            .from('leaderboard_cache')
            .select('*')
            .order('xp', { ascending: false })
            .limit(limit);

        if (error) throw error;

        // Format response
        const users = (leaderboard || []).map((entry, index) => ({
            id: entry.user_id,
            rank: index + 1,
            name: entry.display_name || 'Anonyme',
            avatar: entry.avatar || '👨‍🎓',
            xp: entry.xp || 0,
            streak: entry.streak || 0,
            change: 'same' as const,
        }));

        // Get current user's rank if logged in
        const { data: { user } } = await supabase.auth.getUser();
        let currentUserRank = null;

        if (user) {
            const { data: userEntry } = await supabase
                .from('leaderboard_cache')
                .select('rank, xp, streak')
                .eq('user_id', user.id)
                .single();

            if (userEntry) {
                currentUserRank = {
                    rank: userEntry.rank,
                    xp: userEntry.xp,
                    streak: userEntry.streak,
                };
            }
        }

        return NextResponse.json({
            users,
            currentUser: currentUserRank,
            period,
        });
    } catch (error) {
        console.error('Leaderboard API error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch leaderboard' },
            { status: 500 }
        );
    }
}
