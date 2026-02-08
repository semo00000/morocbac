'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Medal, Crown, TrendingUp, TrendingDown, Minus, Flame, Zap, Target, Users, Calendar } from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

interface LeaderboardUser {
    id: string;
    rank: number;
    name: string;
    avatar: string;
    xp: number;
    streak: number;
    change: 'up' | 'down' | 'same';
    isCurrentUser?: boolean;
}

// Mock leaderboard data - would come from Supabase in production
const generateMockUsers = (): LeaderboardUser[] => [
    { id: '1', rank: 1, name: 'Youssef M.', avatar: '👨‍🎓', xp: 15420, streak: 45, change: 'same' },
    { id: '2', rank: 2, name: 'Fatima Z.', avatar: '👩‍🎓', xp: 14850, streak: 38, change: 'up' },
    { id: '3', rank: 3, name: 'Omar K.', avatar: '🧑‍🎓', xp: 13200, streak: 30, change: 'up' },
    { id: '4', rank: 4, name: 'Salma B.', avatar: '👩‍💻', xp: 12100, streak: 25, change: 'down' },
    { id: '5', rank: 5, name: 'Ahmed R.', avatar: '👨‍💻', xp: 11800, streak: 22, change: 'same' },
    { id: '6', rank: 6, name: 'Khadija A.', avatar: '👩‍🔬', xp: 10950, streak: 20, change: 'up' },
    { id: '7', rank: 7, name: 'Hamza L.', avatar: '🧑‍🔬', xp: 10200, streak: 18, change: 'down' },
    { id: '8', rank: 8, name: 'Nour E.', avatar: '👩‍🎓', xp: 9800, streak: 15, change: 'same' },
    { id: '9', rank: 9, name: 'Mehdi T.', avatar: '👨‍🎓', xp: 9500, streak: 14, change: 'up' },
    { id: '10', rank: 10, name: 'Asmaa H.', avatar: '👩‍💻', xp: 9100, streak: 12, change: 'down' },
];

type TimeFilter = 'today' | 'week' | 'month' | 'all';

function RankBadge({ rank }: { rank: number }) {
    if (rank === 1) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg">
                <Crown className="w-5 h-5 text-white" />
            </div>
        );
    }
    if (rank === 2) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center shadow-lg">
                <Medal className="w-5 h-5 text-white" />
            </div>
        );
    }
    if (rank === 3) {
        return (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center shadow-lg">
                <Medal className="w-5 h-5 text-white" />
            </div>
        );
    }
    return (
        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-lg">
            {rank}
        </div>
    );
}

function ChangeIndicator({ change }: { change: 'up' | 'down' | 'same' }) {
    if (change === 'up') {
        return <TrendingUp className="w-4 h-4 text-green-500" />;
    }
    if (change === 'down') {
        return <TrendingDown className="w-4 h-4 text-red-500" />;
    }
    return <Minus className="w-4 h-4 text-gray-400" />;
}

export default function LeaderboardPage() {
    const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [loading, setLoading] = useState(true);
    const { progress, user } = useUserStore();

    // Current user's mock rank
    const currentUserRank = 42;
    const currentUserData: LeaderboardUser = {
        id: 'current',
        rank: currentUserRank,
        name: user?.name || 'Toi',
        avatar: '🎯',
        xp: progress.xp || 1250,
        streak: progress.streak || 7,
        change: 'up',
        isCurrentUser: true,
    };

    useEffect(() => {
        // Simulate API call
        setLoading(true);
        setTimeout(() => {
            setUsers(generateMockUsers());
            setLoading(false);
        }, 500);
    }, [timeFilter]);

    const timeFilters: { key: TimeFilter; label: string; icon: React.ReactNode }[] = [
        { key: 'today', label: "Aujourd'hui", icon: <Zap className="w-4 h-4" /> },
        { key: 'week', label: 'Cette semaine', icon: <Calendar className="w-4 h-4" /> },
        { key: 'month', label: 'Ce mois', icon: <Target className="w-4 h-4" /> },
        { key: 'all', label: 'Tout temps', icon: <Trophy className="w-4 h-4" /> },
    ];

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <div className="inline-flex items-center gap-2 mb-4">
                    <Trophy className="w-8 h-8 text-amber-500" />
                    <h1 className="text-3xl font-bold">Classement</h1>
                </div>
                <p className="text-[var(--color-text-secondary)]">
                    Affronte les meilleurs élèves du Maroc! 🇲🇦
                </p>
            </motion.div>

            {/* Time Filter */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {timeFilters.map((filter) => (
                    <button
                        key={filter.key}
                        onClick={() => setTimeFilter(filter.key)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                            timeFilter === filter.key
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                        )}
                    >
                        {filter.icon}
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Your Position Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6"
            >
                <Card className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                                {currentUserData.avatar}
                            </div>
                            <div>
                                <p className="text-white/80 text-sm">Ta position</p>
                                <p className="text-2xl font-bold">#{currentUserRank}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-2 mb-1">
                                <Zap className="w-4 h-4" />
                                <span className="font-bold">{currentUserData.xp.toLocaleString()} XP</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Flame className="w-4 h-4" />
                                <span>{currentUserData.streak} jours</span>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/20">
                        <p className="text-sm text-white/80">
                            🎯 Plus que <strong>850 XP</strong> pour atteindre le top 40!
                        </p>
                    </div>
                </Card>
            </motion.div>

            {/* Top 3 Podium */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
            >
                <div className="flex items-end justify-center gap-4 h-48">
                    {/* 2nd Place */}
                    {users[1] && (
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-center"
                        >
                            <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-2xl shadow-lg">
                                {users[1].avatar}
                            </div>
                            <p className="font-medium text-sm truncate max-w-20">{users[1].name}</p>
                            <p className="text-xs text-[var(--color-text-secondary)]">{users[1].xp.toLocaleString()} XP</p>
                            <div className="mt-2 w-20 h-24 bg-gradient-to-t from-gray-300 to-gray-200 rounded-t-lg flex items-center justify-center">
                                <span className="text-3xl font-bold text-gray-600">2</span>
                            </div>
                        </motion.div>
                    )}

                    {/* 1st Place */}
                    {users[0] && (
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-center"
                        >
                            <Crown className="w-6 h-6 mx-auto mb-1 text-yellow-500" />
                            <div className="w-20 h-20 mx-auto mb-2 rounded-full bg-gradient-to-br from-yellow-300 to-amber-400 flex items-center justify-center text-3xl shadow-lg ring-4 ring-yellow-200">
                                {users[0].avatar}
                            </div>
                            <p className="font-semibold truncate max-w-24">{users[0].name}</p>
                            <p className="text-xs text-[var(--color-text-secondary)]">{users[0].xp.toLocaleString()} XP</p>
                            <div className="mt-2 w-24 h-32 bg-gradient-to-t from-yellow-400 to-amber-300 rounded-t-lg flex items-center justify-center">
                                <span className="text-4xl font-bold text-yellow-700">1</span>
                            </div>
                        </motion.div>
                    )}

                    {/* 3rd Place */}
                    {users[2] && (
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-center"
                        >
                            <div className="w-14 h-14 mx-auto mb-2 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-xl shadow-lg">
                                {users[2].avatar}
                            </div>
                            <p className="font-medium text-sm truncate max-w-16">{users[2].name}</p>
                            <p className="text-xs text-[var(--color-text-secondary)]">{users[2].xp.toLocaleString()} XP</p>
                            <div className="mt-2 w-16 h-16 bg-gradient-to-t from-amber-600 to-amber-500 rounded-t-lg flex items-center justify-center">
                                <span className="text-2xl font-bold text-amber-100">3</span>
                            </div>
                        </motion.div>
                    )}
                </div>
            </motion.div>

            {/* Full Leaderboard */}
            <Card className="overflow-hidden">
                <div className="p-4 border-b border-[var(--color-border)]">
                    <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-[var(--color-text-secondary)]" />
                        <h2 className="font-semibold">Top 10</h2>
                    </div>
                </div>

                <AnimatePresence>
                    {loading ? (
                        <div className="p-4 space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="flex items-center gap-4 animate-pulse">
                                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
                                    <div className="flex-1">
                                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                                    </div>
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="divide-y divide-[var(--color-border)]">
                            {users.map((user, index) => (
                                <motion.div
                                    key={user.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={cn(
                                        'flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors',
                                        user.isCurrentUser && 'bg-purple-50 dark:bg-purple-900/20'
                                    )}
                                >
                                    <RankBadge rank={user.rank} />

                                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xl">
                                        {user.avatar}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{user.name}</p>
                                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                                            <Flame className="w-3 h-3 text-orange-500" />
                                            <span>{user.streak} jours</span>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <div className="flex items-center gap-1 font-semibold">
                                            <Zap className="w-4 h-4 text-purple-500" />
                                            {user.xp.toLocaleString()}
                                        </div>
                                        <div className="flex items-center justify-end gap-1">
                                            <ChangeIndicator change={user.change} />
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </AnimatePresence>
            </Card>

            {/* Weekly Challenge */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6"
            >
                <Card className="p-6 bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                            <Target className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg">Défi de la semaine</h3>
                            <p className="text-white/80 text-sm">Termine 5 leçons pour gagner 500 XP bonus!</p>
                        </div>
                    </div>
                    <div className="bg-white/20 rounded-full h-3 overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '60%' }}
                            transition={{ delay: 0.8, duration: 0.5 }}
                            className="h-full bg-white rounded-full"
                        />
                    </div>
                    <div className="flex justify-between mt-2 text-sm">
                        <span>3/5 leçons</span>
                        <span className="text-white/80">2 jours restants</span>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
