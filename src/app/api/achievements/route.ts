import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();

        // Get all achievements
        const { data: allAchievements, error: achievementsError } = await supabase
            .from('achievements')
            .select('*')
            .order('category', { ascending: true });

        if (achievementsError) throw achievementsError;

        // Get user's unlocked achievements if logged in
        let unlockedIds: string[] = [];
        if (user) {
            const { data: userAchievements } = await supabase
                .from('user_achievements')
                .select('achievement_id, unlocked_at')
                .eq('user_id', user.id);

            unlockedIds = (userAchievements || []).map(ua => ua.achievement_id);
        }

        // Format response
        const achievements = (allAchievements || []).map(a => ({
            id: a.id,
            title: a.title,
            description: a.description,
            icon: a.icon,
            xpReward: a.xp_reward,
            category: a.category,
            requirement: a.requirement,
            unlocked: unlockedIds.includes(a.id),
        }));

        return NextResponse.json({ achievements });
    } catch (error) {
        console.error('Achievements GET error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch achievements' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { achievementId } = await request.json();

        // Check if already unlocked
        const { data: existing } = await supabase
            .from('user_achievements')
            .select('id')
            .eq('user_id', user.id)
            .eq('achievement_id', achievementId)
            .single();

        if (existing) {
            return NextResponse.json({ success: false, message: 'Already unlocked' });
        }

        // Get achievement details
        const { data: achievement } = await supabase
            .from('achievements')
            .select('*')
            .eq('id', achievementId)
            .single();

        if (!achievement) {
            return NextResponse.json({ error: 'Achievement not found' }, { status: 404 });
        }

        // Unlock achievement
        await supabase
            .from('user_achievements')
            .insert({
                user_id: user.id,
                achievement_id: achievementId,
            });

        // Award XP bonus
        if (achievement.xp_reward > 0) {
            await supabase.rpc('increment_xp', {
                user_id_param: user.id,
                amount_param: achievement.xp_reward,
            });
        }

        return NextResponse.json({
            success: true,
            achievement: {
                id: achievement.id,
                title: achievement.title,
                icon: achievement.icon,
                xpReward: achievement.xp_reward,
            },
        });
    } catch (error) {
        console.error('Achievements POST error:', error);
        return NextResponse.json(
            { error: 'Failed to unlock achievement' },
            { status: 500 }
        );
    }
}
