'use client';

import { motion } from 'framer-motion';
import {
    User,
    Mail,
    Calendar,
    Flame,
    Zap,
    Trophy,
    BookOpen,
    Target,
    TrendingUp,
    Settings,
    LogOut
} from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '@/components/ui';
import { useUserStore } from '@/lib/store';
import { SUBJECTS, getMasteryLevel } from '@/lib/utils';

const ACHIEVEMENTS = [
    { id: 1, name: 'Premier Pas', description: 'Terminer votre première leçon', icon: '🎯', unlocked: true },
    { id: 2, name: 'Mathématicien', description: 'Résoudre 50 problèmes de maths', icon: '📐', unlocked: true },
    { id: 3, name: 'Série de 7', description: 'Maintenir 7 jours de série', icon: '🔥', unlocked: false },
    { id: 4, name: 'Physicien', description: 'Maîtriser 5 chapitres de physique', icon: '⚡', unlocked: false },
    { id: 5, name: 'Chimiste', description: 'Équilibrer 20 équations chimiques', icon: '🧪', unlocked: false },
    { id: 6, name: 'Biologiste', description: 'Compléter le module SVT', icon: '🧬', unlocked: false },
];

export default function ProfilePage() {
    const { user, progress, preferences } = useUserStore();

    const totalLessons = Object.values(progress.subjectProgress).reduce(
        (acc, sub) => acc + sub.lessonsCompleted, 0
    );
    const totalProblems = Object.values(progress.subjectProgress).reduce(
        (acc, sub) => acc + sub.problemsSolved, 0
    );

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Profile Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Card className="relative overflow-hidden mb-8">
                    <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]" />

                    <div className="relative pt-12 flex flex-col md:flex-row md:items-end gap-4">
                        <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-800 flex items-center justify-center text-4xl shadow-lg">
                            {user.avatar || '👤'}
                        </div>

                        <div className="flex-1">
                            <h1 className="text-2xl font-bold">{user.name || 'Étudiant'}</h1>
                            <p className="text-[var(--color-text-secondary)] flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                {user.email || 'Non connecté'}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button variant="secondary" size="sm">
                                <Settings className="w-4 h-4 mr-2" />
                                Paramètres
                            </Button>
                            <Button variant="ghost" size="sm">
                                <LogOut className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {[
                    { icon: Flame, label: 'Série', value: progress.streak, suffix: 'jours', color: 'text-orange-500' },
                    { icon: Zap, label: 'XP Total', value: progress.xp, color: 'text-purple-500' },
                    { icon: BookOpen, label: 'Leçons', value: totalLessons, color: 'text-blue-500' },
                    { icon: Target, label: 'Exercices', value: totalProblems, color: 'text-green-500' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="text-center">
                            <stat.icon className={`w-8 h-8 mx-auto mb-2 ${stat.color}`} />
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <div className="text-sm text-[var(--color-text-secondary)]">
                                {stat.label} {stat.suffix}
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Subject Progress */}
            <Card className="mb-8">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Progression par Matière
                </h2>

                <div className="space-y-6">
                    {SUBJECTS.map(subject => {
                        const subProgress = progress.subjectProgress[subject.id];
                        const mastery = getMasteryLevel(subProgress?.masteryScore || 0);

                        return (
                            <div key={subject.id}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{subject.icon}</span>
                                        <div>
                                            <h3 className="font-semibold">{subject.name}</h3>
                                            <span className={`text-sm ${mastery.color}`}>{mastery.label}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-lg font-bold">{subProgress?.masteryScore || 0}%</span>
                                        <div className="text-xs text-[var(--color-text-secondary)]">
                                            {subProgress?.lessonsCompleted || 0} leçons
                                        </div>
                                    </div>
                                </div>
                                <ProgressBar value={subProgress?.masteryScore || 0} size="sm" />
                            </div>
                        );
                    })}
                </div>
            </Card>

            {/* Achievements */}
            <Card>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Badges ({ACHIEVEMENTS.filter(a => a.unlocked).length}/{ACHIEVEMENTS.length})
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {ACHIEVEMENTS.map((achievement, i) => (
                        <motion.div
                            key={achievement.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className={`p-4 rounded-xl text-center ${achievement.unlocked
                                    ? 'bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800'
                                    : 'bg-gray-50 dark:bg-gray-800/50 opacity-50'
                                }`}
                        >
                            <span className="text-3xl block mb-2">{achievement.icon}</span>
                            <h3 className="font-semibold text-sm">{achievement.name}</h3>
                            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                                {achievement.description}
                            </p>
                            {achievement.unlocked && (
                                <Badge variant="success" className="mt-2">Débloqué</Badge>
                            )}
                        </motion.div>
                    ))}
                </div>
            </Card>
        </div>
    );
}
