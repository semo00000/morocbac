'use client';

import { motion } from 'framer-motion';
import { useAchievements } from '@/hooks/use-progress';
import { useUserStore } from '@/lib/store';
import { AchievementCard } from '@/components/achievements/AchievementCard';
import { Loader2, Trophy, Star, Medal } from 'lucide-react';
import { ProgressBar } from '@/components/ui';

export default function AchievementsPage() {
    const { progress } = useUserStore();
    const { data: achievements, isLoading } = useAchievements();

    // Calculate stats
    const totalAchievements = achievements?.length || 0;
    const unlockedCount = achievements?.filter(a => a.unlocked).length || 0;
    const completionPercentage = totalAchievements > 0
        ? Math.round((unlockedCount / totalAchievements) * 100)
        : 0;

    const categories = [
        { id: 'all', label: 'Tous' },
        { id: 'learning', label: 'Apprentissage' },
        { id: 'streak', label: 'Série' },
        { id: 'mastery', label: 'Maîtrise' },
        { id: 'social', label: 'Social' },
    ];

    return (
        <div className="min-h-screen bg-[var(--color-bg)] pb-20 md:pb-8">
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
                        <Trophy className="w-8 h-8 text-yellow-500" />
                        Succès & Badges
                    </h1>
                    <p className="text-[var(--color-text-secondary)]">
                        Débloquez des badges et gagnez des XP en progressant dans vos études.
                    </p>
                </motion.div>

                {/* Progress Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-gray-200 dark:border-slate-700 shadow-sm mb-8"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1">
                            <div className="flex justify-between items-end mb-2">
                                <div>
                                    <span className="text-3xl font-bold text-[var(--color-primary)]">
                                        {unlockedCount}
                                    </span>
                                    <span className="text-[var(--color-text-secondary)] ml-2">
                                        / {totalAchievements} débloqués
                                    </span>
                                </div>
                                <span className="font-bold text-[var(--color-accent)]">
                                    {completionPercentage}%
                                </span>
                            </div>
                            <div className="h-3 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${completionPercentage}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-center min-w-[100px]">
                                <Star className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                                <div className="text-xl font-bold text-blue-700 dark:text-blue-400">
                                    {progress.xp}
                                </div>
                                <div className="text-xs text-blue-600 dark:text-blue-300 font-medium">
                                    Total XP
                                </div>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl text-center min-w-[100px]">
                                <Medal className="w-6 h-6 text-purple-500 mx-auto mb-1" />
                                <div className="text-xl font-bold text-purple-700 dark:text-purple-400">
                                    {Math.floor(progress.xp / 1000) + 1}
                                </div>
                                <div className="text-xs text-purple-600 dark:text-purple-300 font-medium">
                                    Niveau
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Achievements List */}
                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-[var(--color-primary)]" />
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {achievements?.map((achievement, index) => (
                            <AchievementCard
                                key={achievement.id}
                                achievement={achievement}
                                index={index}
                            />
                        ))}

                        {achievements?.length === 0 && (
                            <div className="text-center py-20 text-[var(--color-text-secondary)] bg-white dark:bg-slate-800 rounded-xl border border-dashed border-gray-300 dark:border-slate-700">
                                <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>Aucun succès disponible pour le moment.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
