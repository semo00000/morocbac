'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import {
    Clock, ChevronLeft, ChevronRight, Check, X,
    AlertTriangle, Flag, RotateCcw, Trophy, Zap
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface ExamQuestion {
    id: string;
    order_index: number;
    question_text: string;
    question_type: 'mcq' | 'open' | 'calculation';
    points: number;
    options?: string[];
    correct_answer: string;
    solution_steps?: string[];
}

// Mock exam data
const MOCK_EXAM = {
    id: '1',
    title: 'Bac 2024 - Session Normale',
    subject_id: 'math',
    duration_minutes: 180,
    total_points: 20,
    questions: [
        {
            id: 'q1',
            order_index: 0,
            question_text: 'Soit f(x) = x³ - 3x² + 2x. Calculer f\'(x) et trouver les points critiques.',
            question_type: 'calculation' as const,
            points: 4,
            correct_answer: 'f\'(x) = 3x² - 6x + 2 ; Points critiques: x = 1 ± √3/3',
            solution_steps: [
                'Dérivée: f\'(x) = 3x² - 6x + 2',
                'f\'(x) = 0 ⟹ 3x² - 6x + 2 = 0',
                'Discriminant: Δ = 36 - 24 = 12',
                'x = (6 ± 2√3) / 6 = 1 ± √3/3'
            ]
        },
        {
            id: 'q2',
            order_index: 1,
            question_text: 'Quelle est la limite de (sin x)/x quand x tend vers 0?',
            question_type: 'mcq' as const,
            points: 2,
            options: ['0', '1', '+∞', 'La limite n\'existe pas'],
            correct_answer: '1',
        },
        {
            id: 'q3',
            order_index: 2,
            question_text: 'Résoudre l\'équation: e^(2x) - 3e^x + 2 = 0',
            question_type: 'calculation' as const,
            points: 4,
            correct_answer: 'x = 0 ou x = ln(2)',
            solution_steps: [
                'Posons y = e^x, donc y > 0',
                'L\'équation devient: y² - 3y + 2 = 0',
                '(y-1)(y-2) = 0',
                'y = 1 ou y = 2',
                'e^x = 1 ⟹ x = 0',
                'e^x = 2 ⟹ x = ln(2)'
            ]
        },
        {
            id: 'q4',
            order_index: 3,
            question_text: 'Calculer l\'intégrale ∫₀¹ x·e^x dx',
            question_type: 'calculation' as const,
            points: 4,
            correct_answer: '1',
            solution_steps: [
                'Intégration par parties: u = x, dv = e^x dx',
                'du = dx, v = e^x',
                '∫x·e^x dx = x·e^x - ∫e^x dx = x·e^x - e^x + C',
                '[x·e^x - e^x]₀¹ = (1·e - e) - (0 - 1) = 1'
            ]
        },
        {
            id: 'q5',
            order_index: 4,
            question_text: 'La fonction f(x) = ln(x)/x est croissante sur:',
            question_type: 'mcq' as const,
            points: 2,
            options: [']0, 1]', ']0, e]', '[1, +∞[', '[e, +∞['],
            correct_answer: ']0, e]',
        },
        {
            id: 'q6',
            order_index: 5,
            question_text: 'Soit (Un) définie par U₀ = 2 et Un+1 = 0.5Un + 1. Calculer la limite de cette suite.',
            question_type: 'calculation' as const,
            points: 4,
            correct_answer: 'L = 2',
            solution_steps: [
                'Cherchons la limite L telle que L = 0.5L + 1',
                '0.5L = 1',
                'L = 2',
                'Vérifions la convergence: |Un+1 - 2| = 0.5|Un - 2|',
                'La suite converge géométriquement vers 2'
            ]
        }
    ] as ExamQuestion[]
};

type ExamState = 'intro' | 'in_progress' | 'review' | 'results';

export default function ExamTakingPage() {
    const params = useParams();
    const router = useRouter();
    const examId = params.id as string;

    const [examState, setExamState] = useState<ExamState>('intro');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [flagged, setFlagged] = useState<Set<string>>(new Set());
    const [timeLeft, setTimeLeft] = useState(MOCK_EXAM.duration_minutes * 60);
    const [showSolution, setShowSolution] = useState(false);

    const exam = MOCK_EXAM;
    const questions = exam.questions;
    const question = questions[currentQuestion];

    // Timer
    useEffect(() => {
        if (examState !== 'in_progress') return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setExamState('results');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [examState]);

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleAnswer = (answer: string) => {
        setAnswers(prev => ({ ...prev, [question.id]: answer }));
    };

    const toggleFlag = () => {
        setFlagged(prev => {
            const next = new Set(prev);
            if (next.has(question.id)) {
                next.delete(question.id);
            } else {
                next.add(question.id);
            }
            return next;
        });
    };

    const calculateScore = () => {
        let score = 0;
        let correct = 0;
        questions.forEach(q => {
            const userAnswer = answers[q.id];
            if (userAnswer && userAnswer.toLowerCase().trim() === q.correct_answer.toLowerCase().trim()) {
                score += q.points;
                correct++;
            }
        });
        return { score, correct, total: questions.length };
    };

    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / questions.length) * 100;

    // Intro Screen
    if (examState === 'intro') {
        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Card className="p-8 text-center">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Trophy className="w-10 h-10 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold mb-2">{exam.title}</h1>
                        <p className="text-[var(--color-text-secondary)] mb-6">
                            Prépare-toi pour {exam.duration_minutes} minutes de concentration
                        </p>

                        <div className="grid grid-cols-3 gap-4 mb-8">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-500">{questions.length}</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Questions</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-500">{exam.duration_minutes} min</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Durée</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-500">{exam.total_points} pts</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Total</div>
                            </div>
                        </div>

                        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl mb-6 text-left">
                            <div className="flex items-center gap-2 font-medium text-amber-700 dark:text-amber-400 mb-2">
                                <AlertTriangle className="w-5 h-5" />
                                Instructions
                            </div>
                            <ul className="text-sm text-amber-600 dark:text-amber-300 space-y-1">
                                <li>• Le chronomètre démarre dès que tu cliques sur "Commencer"</li>
                                <li>• Tu peux naviguer entre les questions</li>
                                <li>• Utilise le drapeau 🚩 pour marquer les questions difficiles</li>
                                <li>• Soumets avant la fin du temps imparti</li>
                            </ul>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            onClick={() => setExamState('in_progress')}
                        >
                            <Zap className="w-5 h-5 mr-2" />
                            Commencer l'examen
                        </Button>
                    </Card>
                </motion.div>
            </div>
        );
    }

    // Results Screen
    if (examState === 'results') {
        const { score, correct, total } = calculateScore();
        const percentage = (score / exam.total_points) * 100;

        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <Card className="p-8 text-center">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring' }}
                            className={cn(
                                'w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-white',
                                percentage >= 70 ? 'bg-gradient-to-br from-green-400 to-emerald-500' :
                                    percentage >= 50 ? 'bg-gradient-to-br from-amber-400 to-orange-500' :
                                        'bg-gradient-to-br from-red-400 to-rose-500'
                            )}
                        >
                            <Trophy className="w-12 h-12" />
                        </motion.div>

                        <h1 className="text-3xl font-bold mb-2">
                            {percentage >= 70 ? 'Excellent!' : percentage >= 50 ? 'Bien joué!' : 'Continue à travailler!'}
                        </h1>
                        <p className="text-[var(--color-text-secondary)] mb-8">
                            Tu as terminé l'examen
                        </p>

                        <div className="text-6xl font-bold mb-2">
                            {score}/{exam.total_points}
                        </div>
                        <div className="text-[var(--color-text-secondary)] mb-8">
                            {correct}/{total} réponses correctes
                        </div>

                        <div className="flex gap-3">
                            <Button
                                variant="secondary"
                                className="flex-1"
                                onClick={() => setExamState('review')}
                            >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Voir les corrections
                            </Button>
                            <Button
                                className="flex-1"
                                onClick={() => router.push('/exams')}
                            >
                                Retour aux examens
                            </Button>
                        </div>

                        <div className="mt-8 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                            <div className="flex items-center justify-center gap-2 text-purple-600 dark:text-purple-400">
                                <Zap className="w-5 h-5" />
                                <span className="font-semibold">+{Math.round(score * 10)} XP gagnés!</span>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>
        );
    }

    // In Progress / Review Screen
    return (
        <div className="max-w-4xl mx-auto px-4 py-4">
            {/* Header with Timer */}
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-[var(--color-background)] z-10 py-2">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/exams')}
                    >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Quitter
                    </Button>
                    <ProgressBar value={progress} className="w-32" />
                    <span className="text-sm text-[var(--color-text-secondary)]">
                        {answeredCount}/{questions.length}
                    </span>
                </div>

                {examState === 'in_progress' && (
                    <div className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-full font-mono font-bold',
                        timeLeft < 300 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-700'
                    )}>
                        <Clock className="w-4 h-4" />
                        {formatTime(timeLeft)}
                    </div>
                )}

                {examState === 'review' && (
                    <Badge variant="success">Mode Correction</Badge>
                )}
            </div>

            {/* Question Navigator */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {questions.map((q, i) => (
                    <button
                        key={q.id}
                        onClick={() => setCurrentQuestion(i)}
                        className={cn(
                            'w-10 h-10 rounded-lg font-medium transition-all shrink-0 relative',
                            i === currentQuestion
                                ? 'bg-[var(--color-primary)] text-white'
                                : answers[q.id]
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                        )}
                    >
                        {i + 1}
                        {flagged.has(q.id) && (
                            <Flag className="w-3 h-3 absolute -top-1 -right-1 text-amber-500" />
                        )}
                    </button>
                ))}
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={question.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                >
                    <Card className="p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <Badge>Question {currentQuestion + 1}/{questions.length}</Badge>
                            <div className="flex items-center gap-2">
                                <Badge variant="math">{question.points} points</Badge>
                                <button
                                    onClick={toggleFlag}
                                    className={cn(
                                        'p-2 rounded-lg transition-colors',
                                        flagged.has(question.id)
                                            ? 'bg-amber-100 text-amber-600'
                                            : 'bg-gray-100 text-gray-400 hover:text-amber-500'
                                    )}
                                >
                                    <Flag className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="text-lg mb-6 whitespace-pre-wrap">
                            {question.question_text}
                        </div>

                        {/* MCQ Options */}
                        {question.question_type === 'mcq' && question.options && (
                            <div className="space-y-3">
                                {question.options.map((option, i) => {
                                    const isSelected = answers[question.id] === option;
                                    const isCorrect = option === question.correct_answer;
                                    const showResult = examState === 'review';

                                    return (
                                        <button
                                            key={i}
                                            onClick={() => examState === 'in_progress' && handleAnswer(option)}
                                            disabled={examState === 'review'}
                                            className={cn(
                                                'w-full p-4 rounded-xl text-left transition-all flex items-center gap-3',
                                                examState === 'in_progress' && (
                                                    isSelected
                                                        ? 'bg-[var(--color-primary)] text-white'
                                                        : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                                                ),
                                                showResult && isCorrect && 'bg-green-100 dark:bg-green-900/30 border-2 border-green-500',
                                                showResult && isSelected && !isCorrect && 'bg-red-100 dark:bg-red-900/30 border-2 border-red-500'
                                            )}
                                        >
                                            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-medium shrink-0">
                                                {String.fromCharCode(65 + i)}
                                            </span>
                                            <span className="flex-1">{option}</span>
                                            {showResult && isCorrect && <Check className="w-5 h-5 text-green-600" />}
                                            {showResult && isSelected && !isCorrect && <X className="w-5 h-5 text-red-600" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {/* Open/Calculation Answer */}
                        {(question.question_type === 'calculation' || question.question_type === 'open') && (
                            <div>
                                <textarea
                                    value={answers[question.id] || ''}
                                    onChange={(e) => handleAnswer(e.target.value)}
                                    disabled={examState === 'review'}
                                    placeholder="Écris ta réponse ici..."
                                    className="w-full p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] min-h-[150px] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                                />
                            </div>
                        )}

                        {/* Solution (Review Mode) */}
                        {examState === 'review' && (
                            <div className="mt-6">
                                <button
                                    onClick={() => setShowSolution(!showSolution)}
                                    className="text-[var(--color-primary)] font-medium"
                                >
                                    {showSolution ? 'Masquer' : 'Voir'} la solution
                                </button>

                                <AnimatePresence>
                                    {showSolution && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                                <div className="font-semibold text-green-700 dark:text-green-400 mb-2">
                                                    Réponse correcte:
                                                </div>
                                                <div className="mb-4">{question.correct_answer}</div>

                                                {question.solution_steps && (
                                                    <div>
                                                        <div className="font-semibold text-green-700 dark:text-green-400 mb-2">
                                                            Solution détaillée:
                                                        </div>
                                                        <ol className="list-decimal list-inside space-y-1">
                                                            {question.solution_steps.map((step, i) => (
                                                                <li key={i}>{step}</li>
                                                            ))}
                                                        </ol>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </Card>
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between">
                <Button
                    variant="secondary"
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Précédent
                </Button>

                {currentQuestion === questions.length - 1 ? (
                    examState === 'in_progress' ? (
                        <Button onClick={() => setExamState('results')}>
                            Terminer l'examen
                        </Button>
                    ) : (
                        <Button onClick={() => router.push('/exams')}>
                            Retour aux examens
                        </Button>
                    )
                ) : (
                    <Button
                        onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                    >
                        Suivant
                        <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                )}
            </div>
        </div>
    );
}
