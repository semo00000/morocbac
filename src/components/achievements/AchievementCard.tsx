'use client';

import { motion } from 'framer-motion';
import { Lock, Check, Zap, Trophy, Medal, Star, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Achievement } from '@/hooks/use-progress';

// Map icon strings to components
const iconMap: Record<string, any> = {
    trophy: Trophy,
    medal: Medal,
    star: Star,
    zap: Zap,
    target: Target,
};

interface AchievementCardProps {
    achievement: Achievement;
    index: number;
}

export function AchievementCard({ achievement, index }: AchievementCardProps) {
    const Icon = iconMap[achievement.icon] || Trophy;
    const isUnlocked = achievement.unlocked;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
                "relative group overflow-hidden rounded-xl border p-4 transition-all duration-300",
                isUnlocked
                    ? "bg-white dark:bg-slate-800 border-yellow-500/30 shadow-lg shadow-yellow-500/10 hover:-translate-y-1 hover:shadow-xl hover:shadow-yellow-500/20"
                    : "bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800 opacity-80"
            )}
        >
            {/* Background Glow for Unlocked */}
            {isUnlocked && (
                <div className="absolute -right-12 -top-12 w-24 h-24 bg-yellow-500/10 rounded-full blur-2xl group-hover:bg-yellow-500/20 transition-all" />
            )}

            <div className="flex items-start gap-4">
                {/* Icon Box */}
                <div className={cn(
                    "flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center text-2xl transition-all",
                    isUnlocked
                        ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-md"
                        : "bg-gray-200 dark:bg-slate-800 text-gray-400 dark:text-slate-600"
                )}>
                    {isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className={cn(
                            "font-bold text-lg truncate pr-2",
                            isUnlocked ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-slate-500"
                        )}>
                            {achievement.title}
                        </h3>

                        {/* XP Badge */}
                        <div className={cn(
                            "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold",
                            isUnlocked
                                ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
                                : "bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-500"
                        )}>
                            <Zap className="w-3 h-3" />
                            {achievement.xpReward} XP
                        </div>
                    </div>

                    <p className={cn(
                        "text-sm mt-1",
                        isUnlocked ? "text-gray-600 dark:text-gray-300" : "text-gray-400 dark:text-slate-600"
                    )}>
                        {achievement.description}
                    </p>

                    {/* Progress Bar (if applicable) */}
                    {achievement.total && achievement.total > 0 && (
                        <div className="mt-3">
                            <div className="flex justify-between text-xs mb-1 text-gray-500">
                                <span>Progression</span>
                                <span>{achievement.progress || 0} / {achievement.total}</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-500",
                                        isUnlocked ? "bg-yellow-500" : "bg-gray-300 dark:bg-slate-700"
                                    )}
                                    style={{
                                        width: `${Math.min(100, ((achievement.progress || 0) / achievement.total) * 100)}%`
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Unlocked Status */}
                    {isUnlocked && (
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-medium">
                            <div className="w-4 h-4 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                            </div>
                            Débloqué
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
