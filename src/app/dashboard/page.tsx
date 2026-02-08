'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
    Zap, Flame, Trophy, BookOpen, Brain, Timer, Users,
    ShoppingBag, ChevronRight, Star, TrendingUp, PlayCircle,
    Target, Calendar, Award
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';
import { SUBJECTS } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

// Quick widgets data
const QUICK_ACTIONS = [
    { href: '/practice', icon: Brain, label: 'IA Solveur', color: 'from-purple-500 to-indigo-500' },
    { href: '/exams', icon: BookOpen, label: 'Examens', color: 'from-blue-500 to-cyan-500' },
    { href: '/flashcards', icon: Star, label: 'Flashcards', color: 'from-amber-500 to-orange-500' },
    { href: '/pomodoro', icon: Timer, label: 'Pomodoro', color: 'from-green-500 to-emerald-500' },
];

const DAILY_CHALLENGES = [
    { id: '1', difficulty: 'easy', subject: 'math', title: 'Dérivée simple', xp: 25, completed: true },
    { id: '2', difficulty: 'medium', subject: 'physics', title: 'Loi de Newton', xp: 50, completed: false },
    { id: '3', difficulty: 'hard', subject: 'chemistry', title: 'Équation redox', xp: 100, completed: false },
];

const LEADERBOARD_TOP = [
    { rank: 1, name: 'Sara K.', xp: 5100, avatar: '👩‍🏫' },
    { rank: 2, name: 'Youssef M.', xp: 4800, avatar: '👨‍🎓' },
    { rank: 3, name: 'Fatima Z.', xp: 4500, avatar: '👩‍💼' },
];

export default function DashboardPage() {
    const { progress, user } = useUserStore();

    // Mock enhanced data
    const userXP = progress?.xp ?? 1250;
    const streak = progress?.streak ?? 7;
    const userName = user?.name ?? 'Étudiant';
    const userLevel = Math.floor(userXP / 500) + 1;
    const xpToNextLevel = (userLevel * 500) - userXP;
    const predictedScore = 15.2;

    // Calculate overall mastery
    const overallMastery = Object.values(progress?.subjectProgress ?? {}).reduce(
        (acc, sub) => acc + (sub?.masteryScore ?? 0), 0
    ) / 4;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Welcome Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold mb-1">
                            Bonjour, {userName}! 👋
                        </h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Prêt pour une nouvelle session d'apprentissage?
                        </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20">
                            <Zap className="w-5 h-5 text-amber-500" />
                            <span className="font-bold text-amber-600">{userXP.toLocaleString()} XP</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-50 dark:bg-orange-900/20">
                            <Flame className="w-5 h-5 text-orange-500" />
                            <span className="font-bold text-orange-600">{streak} jours</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Main Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Quick Actions */}
                    <div className="grid grid-cols-4 gap-4">
                        {QUICK_ACTIONS.map((action, index) => (
                            <motion.div
                                key={action.href}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link href={action.href}>
                                    <Card className="p-4 text-center hover:scale-105 transition-transform" hover>
                                        <div className={cn(
                                            'w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center bg-gradient-to-br',
                                            action.color
                                        )}>
                                            <action.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <span className="text-sm font-medium">{action.label}</span>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>

                    {/* Continue Learning */}
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <PlayCircle className="w-5 h-5 text-[var(--color-primary)]" />
                                Continuer l'apprentissage
                            </h2>
                            <Link href="/subjects" className="text-sm text-[var(--color-primary)] hover:underline">
                                Voir tout
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {SUBJECTS.slice(0, 3).map((subject, i) => (
                                <Link key={subject.id} href={`/subjects/${subject.id}`}>
                                    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                        <div className="text-3xl">{subject.icon}</div>
                                        <div className="flex-1">
                                            <h3 className="font-medium">{subject.name}</h3>
                                            <p className="text-sm text-[var(--color-text-secondary)]">
                                                {progress?.subjectProgress?.[subject.id]?.lessonsCompleted ?? 0}/12 leçons
                                            </p>
                                        </div>
                                        <ProgressBar
                                            value={progress?.subjectProgress?.[subject.id]?.masteryScore ?? 0}
                                            className="w-24"
                                        />
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </Card>

                    {/* Daily Challenges */}
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <Target className="w-5 h-5 text-orange-500" />
                                Défis du jour
                            </h2>
                            <Link href="/challenges" className="text-sm text-[var(--color-primary)] hover:underline">
                                Tout voir
                            </Link>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            {DAILY_CHALLENGES.map((challenge) => (
                                <div
                                    key={challenge.id}
                                    className={cn(
                                        'p-4 rounded-xl text-center transition-all',
                                        challenge.completed
                                            ? 'bg-green-50 dark:bg-green-900/20 ring-2 ring-green-400'
                                            : 'bg-gray-50 dark:bg-gray-800 hover:scale-105 cursor-pointer'
                                    )}
                                >
                                    <div className="text-2xl mb-2">
                                        {challenge.difficulty === 'easy' ? '⭐' : challenge.difficulty === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                                    </div>
                                    <div className="text-sm font-medium line-clamp-1">{challenge.title}</div>
                                    <Badge
                                        variant={challenge.completed ? 'success' : 'warning'}
                                        className="mt-2"
                                    >
                                        {challenge.completed ? '✓ Fait' : `+${challenge.xp} XP`}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Subject Progress Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {SUBJECTS.map((subject, i) => (
                            <motion.div
                                key={subject.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link href={`/subjects/${subject.id}`}>
                                    <Card className="p-4 hover:scale-105 transition-transform" hover>
                                        <div className="text-3xl mb-2">{subject.icon}</div>
                                        <h3 className="font-medium text-sm mb-2">{subject.name}</h3>
                                        <ProgressBar
                                            value={progress?.subjectProgress?.[subject.id]?.masteryScore ?? 0}
                                        />
                                        <div className="text-xs text-[var(--color-text-secondary)] mt-1">
                                            {progress?.subjectProgress?.[subject.id]?.masteryScore ?? 0}% maîtrisé
                                        </div>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Level Card */}
                    <Card className="p-6 bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
                                🎓
                            </div>
                            <div>
                                <div className="text-sm text-white/80">Niveau actuel</div>
                                <div className="text-3xl font-bold">{userLevel}</div>
                            </div>
                        </div>
                        <ProgressBar
                            value={((500 - xpToNextLevel) / 500) * 100}
                            className="mb-2 bg-white/20"
                        />
                        <div className="text-sm text-white/80">
                            {xpToNextLevel} XP pour le niveau {userLevel + 1}
                        </div>
                    </Card>

                    {/* Predicted Score */}
                    <Card className="p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-green-500" />
                            <h3 className="font-bold">Score prédit BAC</h3>
                        </div>
                        <div className="text-center mb-4">
                            <div className="text-5xl font-bold text-[var(--color-primary)]">
                                {predictedScore.toFixed(1)}
                            </div>
                            <div className="text-sm text-[var(--color-text-secondary)]">sur 20</div>
                        </div>
                        <Link href="/analytics">
                            <Button variant="secondary" className="w-full" size="sm">
                                Voir l'analyse complète
                            </Button>
                        </Link>
                    </Card>

                    {/* Mini Leaderboard */}
                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-amber-500" />
                                Top 3
                            </h3>
                            <Link href="/leaderboard" className="text-sm text-[var(--color-primary)] hover:underline">
                                Voir tout
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {LEADERBOARD_TOP.map((player) => (
                                <div key={player.rank} className="flex items-center gap-3">
                                    <div className={cn(
                                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                                        player.rank === 1 ? 'bg-amber-100 text-amber-600' :
                                            player.rank === 2 ? 'bg-gray-100 text-gray-600' :
                                                'bg-orange-100 text-orange-600'
                                    )}>
                                        {player.rank}
                                    </div>
                                    <div className="text-xl">{player.avatar}</div>
                                    <div className="flex-1">
                                        <div className="font-medium text-sm">{player.name}</div>
                                        <div className="text-xs text-[var(--color-text-secondary)]">
                                            {player.xp.toLocaleString()} XP
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Quick Links */}
                    <Card className="p-4">
                        <div className="grid grid-cols-2 gap-2">
                            <Link href="/shop">
                                <div className="p-3 rounded-xl bg-pink-50 dark:bg-pink-900/20 text-center hover:scale-105 transition-transform">
                                    <ShoppingBag className="w-6 h-6 mx-auto mb-1 text-pink-500" />
                                    <span className="text-xs font-medium">Boutique</span>
                                </div>
                            </Link>
                            <Link href="/friends">
                                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-center hover:scale-105 transition-transform">
                                    <Users className="w-6 h-6 mx-auto mb-1 text-blue-500" />
                                    <span className="text-xs font-medium">Amis</span>
                                </div>
                            </Link>
                            <Link href="/achievements">
                                <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-900/20 text-center hover:scale-105 transition-transform">
                                    <Award className="w-6 h-6 mx-auto mb-1 text-purple-500" />
                                    <span className="text-xs font-medium">Succès</span>
                                </div>
                            </Link>
                            <Link href="/profile">
                                <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 text-center hover:scale-105 transition-transform">
                                    <Calendar className="w-6 h-6 mx-auto mb-1 text-green-500" />
                                    <span className="text-xs font-medium">Profil</span>
                                </div>
                            </Link>
                        </div>
                    </Card>

                    {/* Streak Reminder */}
                    <Card className="p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20">
                        <div className="flex items-center gap-3">
                            <div className="text-4xl">🔥</div>
                            <div>
                                <div className="font-bold text-orange-600">{streak} jours de série</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">
                                    Étudie aujourd'hui pour continuer!
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
