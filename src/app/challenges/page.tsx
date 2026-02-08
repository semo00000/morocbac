'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Flame, Zap, Trophy, Check, X, ChevronRight,
    Clock, Star, Gift, Sparkles
} from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Challenge {
    id: string;
    difficulty: 'easy' | 'medium' | 'hard';
    question: string;
    options: string[];
    correct: number;
    subject: string;
    xpReward: number;
    completed: boolean;
    correct_answered?: boolean;
}

// Mock data - will be API
const DAILY_CHALLENGES: Challenge[] = [
    {
        id: 'easy',
        difficulty: 'easy',
        question: 'Quelle est la dérivée de x² ?',
        options: ['x', '2x', 'x²', '2'],
        correct: 1,
        subject: 'math',
        xpReward: 25,
        completed: false
    },
    {
        id: 'medium',
        difficulty: 'medium',
        question: 'Calculer la limite de (1 + 1/n)^n quand n → +∞',
        options: ['0', '1', 'e', '+∞'],
        correct: 2,
        subject: 'math',
        xpReward: 50,
        completed: false
    },
    {
        id: 'hard',
        difficulty: 'hard',
        question: 'Résoudre: ∫ ln(x)/x² dx',
        options: ['-(ln(x)+1)/x + C', 'ln(x)/x + C', '-ln(x)/x + C', '(ln(x)-1)/x + C'],
        correct: 0,
        subject: 'math',
        xpReward: 100,
        completed: false
    }
];

const difficultyConfig = {
    easy: { label: 'Facile', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30', icon: '🟢' },
    medium: { label: 'Moyen', color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', icon: '🟡' },
    hard: { label: 'Difficile', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', icon: '🔴' }
};

interface DailyChallengesWidgetProps {
    onComplete?: (xp: number) => void;
    compact?: boolean;
}

export function DailyChallengesWidget({ onComplete, compact = false }: DailyChallengesWidgetProps) {
    const [challenges, setChallenges] = useState<Challenge[]>(DAILY_CHALLENGES);
    const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [streak, setStreak] = useState(5); // Mock streak

    const completedCount = challenges.filter(c => c.completed).length;
    const allCompleted = completedCount === 3;
    const bonusAvailable = allCompleted && !challenges.some(c => !c.correct_answered);

    const handleAnswer = (index: number) => {
        if (showResult) return;
        setSelectedAnswer(index);
        setShowResult(true);

        const isCorrect = index === activeChallenge!.correct;
        const xpEarned = isCorrect ? activeChallenge!.xpReward : 0;

        // Update challenge state
        setChallenges(prev => prev.map(c =>
            c.id === activeChallenge!.id
                ? { ...c, completed: true, correct_answered: isCorrect }
                : c
        ));

        if (onComplete && isCorrect) {
            onComplete(xpEarned);
        }

        // Auto close after delay
        setTimeout(() => {
            setActiveChallenge(null);
            setSelectedAnswer(null);
            setShowResult(false);
        }, 2000);
    };

    const getTimeUntilReset = () => {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        const diff = tomorrow.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    if (compact) {
        return (
            <Card className="p-4">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center">
                            <Flame className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Défis du Jour</h3>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                {completedCount}/3 complétés
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
                        <Clock className="w-4 h-4" />
                        {getTimeUntilReset()}
                    </div>
                </div>

                <div className="flex gap-2">
                    {challenges.map((challenge) => {
                        const config = difficultyConfig[challenge.difficulty];
                        return (
                            <button
                                key={challenge.id}
                                onClick={() => !challenge.completed && setActiveChallenge(challenge)}
                                disabled={challenge.completed}
                                className={cn(
                                    'flex-1 py-3 px-2 rounded-xl text-center transition-all',
                                    challenge.completed
                                        ? challenge.correct_answered
                                            ? 'bg-green-100 dark:bg-green-900/30'
                                            : 'bg-red-100 dark:bg-red-900/30'
                                        : `${config.bg} hover:scale-105`
                                )}
                            >
                                <div className="text-lg mb-1">
                                    {challenge.completed
                                        ? challenge.correct_answered ? '✅' : '❌'
                                        : config.icon}
                                </div>
                                <div className="text-xs font-medium">{config.label}</div>
                                <div className="text-xs text-[var(--color-text-secondary)]">
                                    +{challenge.xpReward} XP
                                </div>
                            </button>
                        );
                    })}
                </div>

                {bonusAvailable && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white text-center"
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Gift className="w-5 h-5" />
                            <span className="font-semibold">Bonus: +50 XP!</span>
                            <Sparkles className="w-5 h-5" />
                        </div>
                    </motion.div>
                )}
            </Card>
        );
    }

    return (
        <>
            <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg">
                            <Flame className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">Défis Quotidiens</h2>
                            <p className="text-[var(--color-text-secondary)]">
                                Complète les 3 pour un bonus!
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="text-center">
                            <div className="flex items-center gap-1 text-2xl font-bold text-orange-500">
                                <Flame className="w-5 h-5" />
                                {streak}
                            </div>
                            <div className="text-xs text-[var(--color-text-secondary)]">Série</div>
                        </div>
                        <div className="text-right text-sm text-[var(--color-text-secondary)]">
                            <Clock className="w-4 h-4 inline mr-1" />
                            Réinitialisation dans {getTimeUntilReset()}
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    {challenges.map((challenge, index) => {
                        const config = difficultyConfig[challenge.difficulty];
                        return (
                            <motion.div
                                key={challenge.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <button
                                    onClick={() => !challenge.completed && setActiveChallenge(challenge)}
                                    disabled={challenge.completed}
                                    className={cn(
                                        'w-full p-4 rounded-xl text-left transition-all flex items-center gap-4',
                                        challenge.completed
                                            ? 'bg-gray-50 dark:bg-gray-800/50'
                                            : `${config.bg} hover:scale-[1.02] hover:shadow-md cursor-pointer`
                                    )}
                                >
                                    <div className={cn(
                                        'w-12 h-12 rounded-xl flex items-center justify-center text-2xl',
                                        challenge.completed
                                            ? challenge.correct_answered
                                                ? 'bg-green-200 dark:bg-green-800'
                                                : 'bg-red-200 dark:bg-red-800'
                                            : 'bg-white/50'
                                    )}>
                                        {challenge.completed
                                            ? challenge.correct_answered ? '✅' : '❌'
                                            : config.icon}
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={cn('font-semibold', config.color)}>
                                                Défi {config.label}
                                            </span>
                                            <Badge variant="math">{challenge.subject}</Badge>
                                        </div>
                                        <p className="text-sm text-[var(--color-text-secondary)] truncate">
                                            {challenge.question}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 font-bold text-amber-500">
                                                <Zap className="w-4 h-4" />
                                                +{challenge.xpReward}
                                            </div>
                                            <div className="text-xs text-[var(--color-text-secondary)]">XP</div>
                                        </div>
                                        {!challenge.completed && (
                                            <ChevronRight className="w-5 h-5 text-gray-400" />
                                        )}
                                    </div>
                                </button>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Bonus Section */}
                {allCompleted && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mt-6 p-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Trophy className="w-8 h-8" />
                                <div>
                                    <div className="font-bold">3/3 Complétés!</div>
                                    <div className="text-sm opacity-90">
                                        {bonusAvailable ? 'Bonus de 50 XP débloqué!' : 'Continue demain!'}
                                    </div>
                                </div>
                            </div>
                            {bonusAvailable && (
                                <div className="flex items-center gap-1 text-2xl font-bold">
                                    <Sparkles className="w-6 h-6" />
                                    +50 XP
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </Card>

            {/* Challenge Modal */}
            <AnimatePresence>
                {activeChallenge && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => !showResult && setActiveChallenge(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg"
                        >
                            <Card className="p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <Badge className={difficultyConfig[activeChallenge.difficulty].bg}>
                                        {difficultyConfig[activeChallenge.difficulty].icon} {difficultyConfig[activeChallenge.difficulty].label}
                                    </Badge>
                                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                                        <Zap className="w-4 h-4" />
                                        +{activeChallenge.xpReward} XP
                                    </div>
                                </div>

                                <h3 className="text-lg font-semibold mb-6">
                                    {activeChallenge.question}
                                </h3>

                                <div className="space-y-3">
                                    {activeChallenge.options.map((option, i) => {
                                        const isSelected = selectedAnswer === i;
                                        const isCorrect = i === activeChallenge.correct;

                                        return (
                                            <button
                                                key={i}
                                                onClick={() => handleAnswer(i)}
                                                disabled={showResult}
                                                className={cn(
                                                    'w-full p-4 rounded-xl text-left transition-all flex items-center gap-3',
                                                    !showResult && 'hover:bg-gray-100 dark:hover:bg-gray-800',
                                                    showResult && isCorrect && 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500',
                                                    showResult && isSelected && !isCorrect && 'bg-red-100 dark:bg-red-900/30 border-2 border-red-500',
                                                    !showResult && 'bg-gray-50 dark:bg-gray-800'
                                                )}
                                            >
                                                <span className="w-8 h-8 rounded-full bg-white dark:bg-gray-700 flex items-center justify-center font-medium shrink-0 border">
                                                    {String.fromCharCode(65 + i)}
                                                </span>
                                                <span className="flex-1">{option}</span>
                                                {showResult && isCorrect && <Check className="w-6 h-6 text-green-600" />}
                                                {showResult && isSelected && !isCorrect && <X className="w-6 h-6 text-red-600" />}
                                            </button>
                                        );
                                    })}
                                </div>

                                {showResult && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={cn(
                                            'mt-6 p-4 rounded-xl text-center',
                                            selectedAnswer === activeChallenge.correct
                                                ? 'bg-green-100 dark:bg-green-900/20'
                                                : 'bg-red-100 dark:bg-red-900/20'
                                        )}
                                    >
                                        <div className="text-4xl mb-2">
                                            {selectedAnswer === activeChallenge.correct ? '🎉' : '😢'}
                                        </div>
                                        <div className={cn(
                                            'font-bold text-lg',
                                            selectedAnswer === activeChallenge.correct ? 'text-green-600' : 'text-red-600'
                                        )}>
                                            {selectedAnswer === activeChallenge.correct
                                                ? `Bravo! +${activeChallenge.xpReward} XP`
                                                : 'Dommage! Essaie demain'
                                            }
                                        </div>
                                    </motion.div>
                                )}
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default function DailyChallengesPage() {
    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <DailyChallengesWidget />
        </div>
    );
}
