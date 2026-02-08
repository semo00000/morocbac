'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, Clock, Target, Zap, Calendar, Trophy,
    BookOpen, Brain, Flame, ChevronDown, Award
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface DailyStats {
    date: string;
    studyMinutes: number;
    lessonsCompleted: number;
    problemsSolved: number;
    xpEarned: number;
}

interface SubjectStats {
    subject: string;
    name: string;
    mastery: number;
    lessonsCompleted: number;
    totalLessons: number;
    color: string;
}

// Mock data
const WEEKLY_STATS: DailyStats[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return {
        date: date.toISOString(),
        studyMinutes: Math.floor(Math.random() * 120) + 30,
        lessonsCompleted: Math.floor(Math.random() * 5),
        problemsSolved: Math.floor(Math.random() * 20) + 5,
        xpEarned: Math.floor(Math.random() * 300) + 100,
    };
});

const SUBJECT_STATS: SubjectStats[] = [
    { subject: 'math', name: 'Mathématiques', mastery: 72, lessonsCompleted: 18, totalLessons: 25, color: 'from-purple-500 to-pink-500' },
    { subject: 'physics', name: 'Physique', mastery: 58, lessonsCompleted: 12, totalLessons: 20, color: 'from-blue-500 to-cyan-500' },
    { subject: 'chemistry', name: 'Chimie', mastery: 45, lessonsCompleted: 8, totalLessons: 18, color: 'from-green-500 to-emerald-500' },
    { subject: 'svt', name: 'SVT', mastery: 65, lessonsCompleted: 10, totalLessons: 15, color: 'from-amber-500 to-orange-500' },
];

// Helper to predict BAC score
const predictBacScore = (subjects: SubjectStats[]) => {
    const avgMastery = subjects.reduce((acc, s) => acc + s.mastery, 0) / subjects.length;
    // Simple linear model: score = 8 + (mastery% / 100) * 12
    return Math.min(20, Math.max(0, 8 + (avgMastery / 100) * 12)).toFixed(1);
};

export default function AnalyticsPage() {
    const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');

    const totalStudyTime = WEEKLY_STATS.reduce((acc, d) => acc + d.studyMinutes, 0);
    const totalXP = WEEKLY_STATS.reduce((acc, d) => acc + d.xpEarned, 0);
    const totalLessons = WEEKLY_STATS.reduce((acc, d) => acc + d.lessonsCompleted, 0);
    const totalProblems = WEEKLY_STATS.reduce((acc, d) => acc + d.problemsSolved, 0);
    const avgStudyTime = Math.round(totalStudyTime / 7);
    const predictedScore = predictBacScore(SUBJECT_STATS);

    const maxMinutes = Math.max(...WEEKLY_STATS.map(d => d.studyMinutes));

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Tableau de Bord</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Tes statistiques d'apprentissage
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Predicted Score Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6"
            >
                <Card className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm opacity-90 mb-1">Score BAC prédit</div>
                            <div className="text-5xl font-bold">{predictedScore}/20</div>
                            <div className="text-sm opacity-75 mt-2">
                                Basé sur ta progression actuelle
                            </div>
                        </div>
                        <div className="w-24 h-24 rounded-full border-4 border-white/30 flex items-center justify-center">
                            <Trophy className="w-12 h-12" />
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-5 h-5 text-blue-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">Temps d'étude</span>
                        </div>
                        <div className="text-2xl font-bold">{Math.floor(totalStudyTime / 60)}h {totalStudyTime % 60}m</div>
                        <div className="text-xs text-[var(--color-text-secondary)]">Cette semaine</div>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                >
                    <Card className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Zap className="w-5 h-5 text-amber-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">XP gagnés</span>
                        </div>
                        <div className="text-2xl font-bold">{totalXP.toLocaleString()}</div>
                        <div className="text-xs text-[var(--color-text-secondary)]">Cette semaine</div>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen className="w-5 h-5 text-green-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">Leçons</span>
                        </div>
                        <div className="text-2xl font-bold">{totalLessons}</div>
                        <div className="text-xs text-[var(--color-text-secondary)]">Complétées</div>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                >
                    <Card className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Target className="w-5 h-5 text-purple-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">Exercices</span>
                        </div>
                        <div className="text-2xl font-bold">{totalProblems}</div>
                        <div className="text-xs text-[var(--color-text-secondary)]">Résolus</div>
                    </Card>
                </motion.div>
            </div>

            {/* Study Time Chart */}
            <Card className="p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-semibold">Temps d'étude quotidien</h2>
                    <div className="flex gap-2">
                        {(['week', 'month', 'all'] as const).map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={cn(
                                    'px-3 py-1 rounded-full text-sm transition-colors',
                                    timeRange === range
                                        ? 'bg-[var(--color-primary)] text-white'
                                        : 'bg-gray-100 dark:bg-gray-800'
                                )}
                            >
                                {range === 'week' ? '7j' : range === 'month' ? '30j' : 'Tout'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="flex items-end justify-between gap-2 h-40">
                    {WEEKLY_STATS.map((day, i) => {
                        const height = (day.studyMinutes / maxMinutes) * 100;
                        const date = new Date(day.date);
                        const dayName = date.toLocaleDateString('fr-FR', { weekday: 'short' });

                        return (
                            <div key={i} className="flex-1 flex flex-col items-center">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${height}%` }}
                                    transition={{ delay: i * 0.1, duration: 0.5 }}
                                    className="w-full bg-gradient-to-t from-purple-500 to-pink-400 rounded-t-lg relative group cursor-pointer"
                                >
                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                        {day.studyMinutes} min
                                    </div>
                                </motion.div>
                                <div className="text-xs text-[var(--color-text-secondary)] mt-2 capitalize">
                                    {dayName}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-[var(--color-text-secondary)]">Moyenne quotidienne</span>
                        <span className="font-semibold">{avgStudyTime} min/jour</span>
                    </div>
                </div>
            </Card>

            {/* Subject Progress */}
            <Card className="p-6 mb-6">
                <h2 className="font-semibold mb-6">Progression par matière</h2>
                <div className="space-y-6">
                    {SUBJECT_STATS.map((subject, i) => (
                        <motion.div
                            key={subject.subject}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        'w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center',
                                        subject.color
                                    )}>
                                        <BookOpen className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-medium">{subject.name}</div>
                                        <div className="text-xs text-[var(--color-text-secondary)]">
                                            {subject.lessonsCompleted}/{subject.totalLessons} leçons
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-lg">{subject.mastery}%</div>
                                    <div className="text-xs text-[var(--color-text-secondary)]">Maîtrise</div>
                                </div>
                            </div>
                            <ProgressBar value={subject.mastery} />
                        </motion.div>
                    ))}
                </div>
            </Card>

            {/* Streak Calendar Preview */}
            <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold">Calendrier d'étude</h2>
                    <Badge className="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
                        <Flame className="w-4 h-4 mr-1" />
                        7 jours
                    </Badge>
                </div>

                {/* Mini Calendar Grid */}
                <div className="grid grid-cols-7 gap-2">
                    {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
                        <div key={i} className="text-center text-xs text-[var(--color-text-secondary)]">
                            {day}
                        </div>
                    ))}
                    {Array.from({ length: 28 }, (_, i) => {
                        const hasActivity = Math.random() > 0.3;
                        const intensity = Math.floor(Math.random() * 4);

                        return (
                            <motion.div
                                key={i}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: i * 0.01 }}
                                className={cn(
                                    'aspect-square rounded-sm',
                                    hasActivity
                                        ? intensity === 0 ? 'bg-green-200 dark:bg-green-900/30'
                                            : intensity === 1 ? 'bg-green-300 dark:bg-green-800/50'
                                                : intensity === 2 ? 'bg-green-400 dark:bg-green-700/70'
                                                    : 'bg-green-500 dark:bg-green-600'
                                        : 'bg-gray-100 dark:bg-gray-800'
                                )}
                            />
                        );
                    })}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
                    <span>Moins</span>
                    <div className="flex gap-1">
                        <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
                        <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900/30" />
                        <div className="w-3 h-3 rounded-sm bg-green-300 dark:bg-green-800/50" />
                        <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700/70" />
                        <div className="w-3 h-3 rounded-sm bg-green-500 dark:bg-green-600" />
                    </div>
                    <span>Plus</span>
                </div>
            </Card>
        </div>
    );
}
