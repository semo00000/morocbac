'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Sparkles,
    Target,
    Filter,
    Play,
    Loader2,
    BookOpen,
    Zap,
    ChevronDown
} from 'lucide-react';

interface QuizGeneratorProps {
    onQuizReady?: (quiz: GeneratedQuiz) => void;
    defaultGrade?: '1Bac' | '2Bac';
}

interface GeneratedQuiz {
    questionCount: number;
    totalPoints: number;
    questions: QuizQuestion[];
    weakPointsIncluded: boolean;
}

interface QuizQuestion {
    id: string;
    index: number;
    questionText: string;
    questionType: 'mcq' | 'open' | 'calculation';
    options?: string[];
    correctAnswer: string;
    solutionSteps?: string[];
    difficulty: string;
    points: number;
    topicName?: string;
    subject?: string;
}

const SUBJECTS = [
    { id: 'physics', label: 'Physique', icon: '⚡' },
    { id: 'chemistry', label: 'Chimie', icon: '🧪' },
    { id: 'math', label: 'Mathématiques', icon: '📐' },
    { id: 'svt', label: 'SVT', icon: '🧬' },
];

const DIFFICULTIES = [
    { id: 'Facile', label: 'Facile', color: 'from-green-500 to-emerald-500' },
    { id: 'Intermédiaire', label: 'Intermédiaire', color: 'from-yellow-500 to-orange-500' },
    { id: 'Avancé', label: 'Avancé', color: 'from-red-500 to-pink-500' },
];

export default function QuizGenerator({ onQuizReady, defaultGrade = '2Bac' }: QuizGeneratorProps) {
    const [grade, setGrade] = useState<'1Bac' | '2Bac'>(defaultGrade);
    const [subject, setSubject] = useState<string | null>(null);
    const [difficulty, setDifficulty] = useState<string | null>(null);
    const [questionCount, setQuestionCount] = useState(10);
    const [includeWeakPoints, setIncludeWeakPoints] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/quiz/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    grade,
                    subject,
                    difficulty,
                    questionCount,
                    includeWeakPoints,
                }),
            });

            if (!response.ok) throw new Error('Failed to generate quiz');

            const data = await response.json();
            onQuizReady?.(data.quiz);
        } catch (error) {
            console.error('Quiz generation failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-3xl p-8 shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">Quiz Personnalisé</h2>
                        <p className="text-[var(--color-text-secondary)] text-sm">Généré depuis 847+ exercices BAC</p>
                    </div>
                </div>

                {/* Grade Selector */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-[var(--color-text-secondary)] mb-2 block">Niveau</label>
                    <div className="grid grid-cols-2 gap-3">
                        {(['1Bac', '2Bac'] as const).map((g) => (
                            <button
                                key={g}
                                onClick={() => setGrade(g)}
                                className={`py-3 px-4 rounded-xl font-medium transition-all ${grade === g
                                    ? 'bg-[var(--color-primary)] text-white shadow-lg'
                                    : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Subject Selector */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-[var(--color-text-secondary)] mb-2 block">Matière</label>
                    <div className="grid grid-cols-2 gap-3">
                        {SUBJECTS.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => setSubject(subject === s.id ? null : s.id)}
                                className={`py-3 px-4 rounded-xl font-medium transition-all flex items-center gap-2 ${subject === s.id
                                    ? 'bg-[var(--color-accent)] text-white shadow-lg'
                                    : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                            >
                                <span>{s.icon}</span>
                                <span>{s.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Difficulty Selector */}
                <div className="mb-6">
                    <label className="text-sm font-medium text-[var(--color-text-secondary)] mb-2 block">Difficulté</label>
                    <div className="grid grid-cols-3 gap-3">
                        {DIFFICULTIES.map((d) => (
                            <button
                                key={d.id}
                                onClick={() => setDifficulty(difficulty === d.id ? null : d.id)}
                                className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${difficulty === d.id
                                    ? `bg-gradient-to-r ${d.color} text-white shadow-lg`
                                    : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Weak Points Toggle */}
                <div className="mb-6 p-4 rounded-xl bg-orange-100 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-500/20">
                    <button
                        onClick={() => setIncludeWeakPoints(!includeWeakPoints)}
                        className="w-full flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <Target className={`w-5 h-5 ${includeWeakPoints ? 'text-orange-500' : 'text-gray-400'}`} />
                            <div className="text-left">
                                <p className="font-medium">Points faibles</p>
                                <p className="text-[var(--color-text-secondary)] text-xs">Inclure des questions sur tes difficultés</p>
                            </div>
                        </div>
                        <div className={`w-12 h-6 rounded-full transition-colors ${includeWeakPoints ? 'bg-orange-500' : 'bg-gray-300 dark:bg-gray-700'
                            }`}>
                            <motion.div
                                animate={{ x: includeWeakPoints ? 24 : 2 }}
                                className="w-5 h-5 mt-0.5 rounded-full bg-white shadow-lg"
                            />
                        </div>
                    </button>
                </div>

                {/* Advanced Options */}
                <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-2 text-[var(--color-text-secondary)] text-sm mb-4 hover:text-[var(--color-text)]"
                >
                    <Filter className="w-4 h-4" />
                    Options avancées
                    <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {showAdvanced && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="mb-6">
                                <label className="text-sm font-medium text-[var(--color-text-secondary)] mb-2 block">
                                    Nombre de questions: {questionCount}
                                </label>
                                <input
                                    type="range"
                                    min="5"
                                    max="30"
                                    value={questionCount}
                                    onChange={(e) => setQuestionCount(parseInt(e.target.value))}
                                    className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                />
                                <div className="flex justify-between text-xs text-[var(--color-text-secondary)] mt-1">
                                    <span>5</span>
                                    <span>30</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Generate Button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white font-bold text-lg shadow-xl shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Génération en cours...
                        </>
                    ) : (
                        <>
                            <Zap className="w-5 h-5" />
                            Générer le Quiz
                        </>
                    )}
                </motion.button>

                {/* Stats Preview */}
                <div className="mt-6 grid grid-cols-3 gap-3">
                    <div className="text-center p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50">
                        <BookOpen className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                        <p className="text-lg font-bold">{questionCount}</p>
                        <p className="text-xs text-[var(--color-text-secondary)]">Questions</p>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50">
                        <Zap className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                        <p className="text-lg font-bold">{questionCount * 2}</p>
                        <p className="text-xs text-[var(--color-text-secondary)]">Points max</p>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-gray-100 dark:bg-gray-800/50">
                        <Target className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                        <p className="text-lg font-bold">{includeWeakPoints ? '30%' : '0%'}</p>
                        <p className="text-xs text-[var(--color-text-secondary)]">Points faibles</p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
