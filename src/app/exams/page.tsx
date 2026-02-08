'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
    FileText, Clock, Trophy, Lock, ChevronRight,
    Filter, Calendar, Star, Zap, Target, Award
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Exam {
    id: string;
    title: string;
    subject_id: string;
    year: number;
    session: 'normale' | 'rattrapage';
    duration_minutes: number;
    total_points: number;
    difficulty: string;
    is_premium: boolean;
    completed?: boolean;
    best_score?: number;
}

// Mock data - will be replaced with API
const MOCK_EXAMS: Exam[] = [
    { id: '1', title: 'Bac 2024 - Session Normale', subject_id: 'math', year: 2024, session: 'normale', duration_minutes: 180, total_points: 20, difficulty: 'Avancé', is_premium: false, completed: true, best_score: 16 },
    { id: '2', title: 'Bac 2024 - Rattrapage', subject_id: 'math', year: 2024, session: 'rattrapage', duration_minutes: 180, total_points: 20, difficulty: 'Avancé', is_premium: false },
    { id: '3', title: 'Bac 2023 - Session Normale', subject_id: 'math', year: 2023, session: 'normale', duration_minutes: 180, total_points: 20, difficulty: 'Intermédiaire', is_premium: false, completed: true, best_score: 14 },
    { id: '4', title: 'Bac 2023 - Rattrapage', subject_id: 'math', year: 2023, session: 'rattrapage', duration_minutes: 180, total_points: 20, difficulty: 'Intermédiaire', is_premium: false },
    { id: '5', title: 'Bac 2022 - Session Normale', subject_id: 'math', year: 2022, session: 'normale', duration_minutes: 180, total_points: 20, difficulty: 'Intermédiaire', is_premium: true },
    { id: '6', title: 'Bac 2022 - Rattrapage', subject_id: 'math', year: 2022, session: 'rattrapage', duration_minutes: 180, total_points: 20, difficulty: 'Intermédiaire', is_premium: true },
    { id: '7', title: 'Bac 2024 - Physique', subject_id: 'physics', year: 2024, session: 'normale', duration_minutes: 180, total_points: 20, difficulty: 'Avancé', is_premium: false },
    { id: '8', title: 'Bac 2024 - Chimie', subject_id: 'chemistry', year: 2024, session: 'normale', duration_minutes: 120, total_points: 20, difficulty: 'Intermédiaire', is_premium: false },
    { id: '9', title: 'Bac 2024 - SVT', subject_id: 'svt', year: 2024, session: 'normale', duration_minutes: 120, total_points: 20, difficulty: 'Intermédiaire', is_premium: false },
];

const subjectColors: Record<string, string> = {
    math: 'from-purple-500 to-pink-500',
    physics: 'from-blue-500 to-cyan-500',
    chemistry: 'from-green-500 to-emerald-500',
    svt: 'from-amber-500 to-orange-500',
};

const subjectNames: Record<string, string> = {
    math: 'Mathématiques',
    physics: 'Physique',
    chemistry: 'Chimie',
    svt: 'SVT',
};

type FilterSubject = 'all' | 'math' | 'physics' | 'chemistry' | 'svt';

export default function ExamsPage() {
    const [exams, setExams] = useState<Exam[]>([]);
    const [filter, setFilter] = useState<FilterSubject>('all');
    const [loading, setLoading] = useState(true);

    // Fetch exams from API
    useEffect(() => {
        async function fetchExams() {
            try {
                setLoading(true);
                const response = await fetch('/api/exams');
                if (!response.ok) throw new Error('Failed to fetch exams');
                const data = await response.json();
                setExams(data.exams || []);
            } catch (error) {
                console.error('Error fetching exams:', error);
                // Fallback to mock data if API fails
                setExams(MOCK_EXAMS);
            } finally {
                setLoading(false);
            }
        }
        fetchExams();
    }, []);

    const filteredExams = filter === 'all'
        ? exams
        : exams.filter(e => e.subject_id === filter);

    const completedCount = exams.filter(e => e.completed).length;
    const averageScore = exams
        .filter(e => e.best_score)
        .reduce((acc, e) => acc + (e.best_score || 0), 0) / (completedCount || 1);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Examens Blancs</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Entraîne-toi avec les vrais sujets du BAC
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-purple-500">
                            <Target className="w-5 h-5" />
                            {completedCount}
                        </div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Complétés</div>
                    </Card>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                >
                    <Card className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-green-500">
                            <Award className="w-5 h-5" />
                            {averageScore.toFixed(1)}/20
                        </div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Moyenne</div>
                    </Card>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1 text-2xl font-bold text-amber-500">
                            <Trophy className="w-5 h-5" />
                            16/20
                        </div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Meilleur</div>
                    </Card>
                </motion.div>
            </div>

            {/* Subject Filter */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {(['all', 'math', 'physics', 'chemistry', 'svt'] as FilterSubject[]).map((subj) => (
                    <button
                        key={subj}
                        onClick={() => setFilter(subj)}
                        className={cn(
                            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                            filter === subj
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)]'
                        )}
                    >
                        {subj === 'all' ? 'Tous' : subjectNames[subj]}
                    </button>
                ))}
            </div>

            {/* Exams List */}
            <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                    {filteredExams.map((exam, index) => (
                        <motion.div
                            key={exam.id}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Link href={exam.is_premium ? '/pricing' : `/exams/${exam.id}`}>
                                <Card
                                    className={cn(
                                        'p-4 hover:shadow-lg transition-all cursor-pointer group',
                                        exam.completed && 'border-l-4 border-l-green-500'
                                    )}
                                    hover
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Subject Icon */}
                                        <div className={cn(
                                            'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white shrink-0',
                                            subjectColors[exam.subject_id]
                                        )}>
                                            <FileText className="w-6 h-6" />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-semibold truncate">{exam.title}</h3>
                                                {exam.is_premium && (
                                                    <Badge variant="warning" className="shrink-0">
                                                        <Lock className="w-3 h-3 mr-1" />
                                                        Pro
                                                    </Badge>
                                                )}
                                                {exam.completed && (
                                                    <Badge variant="success" className="shrink-0">
                                                        ✓ Complété
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-[var(--color-text-secondary)]">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {exam.duration_minutes} min
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Star className="w-4 h-4" />
                                                    {exam.total_points} pts
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    {exam.year}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Score or Arrow */}
                                        <div className="shrink-0 flex items-center gap-2">
                                            {exam.best_score && (
                                                <div className="text-right mr-2">
                                                    <div className="text-lg font-bold text-green-500">
                                                        {exam.best_score}/20
                                                    </div>
                                                    <div className="text-xs text-[var(--color-text-secondary)]">
                                                        Meilleur score
                                                    </div>
                                                </div>
                                            )}
                                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[var(--color-primary)] transition-colors" />
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Empty State */}
            {filteredExams.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                >
                    <FileText className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium mb-2">Aucun examen trouvé</h3>
                    <p className="text-[var(--color-text-secondary)]">
                        Essaie un autre filtre
                    </p>
                </motion.div>
            )}
        </div>
    );
}
