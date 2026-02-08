'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Clock, Target, Zap, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { Card, Button, Badge, ProgressBar } from '@/components/ui';
import { SUBJECTS, cn, type SubjectId } from '@/lib/utils';
import { useQuestions } from '@/hooks/use-questions';
import { addXP, updateStreak } from '@/app/actions';
import { useUserStore } from '@/lib/store';

export default function PracticePage() {
    const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [score, setScore] = useState(0);
    const [quizStarted, setQuizStarted] = useState(false);
    const [answeredQuestions, setAnsweredQuestions] = useState<number[]>([]);

    const { progress, addXP: addXPLocal, updateStreak: updateStreakLocal } = useUserStore();

    // Fetch questions using React Query hook
    const { data: questions = [], isLoading } = useQuestions({
        subjectId: selectedSubject || undefined,
        limit: 10,
    });

    const question = questions[currentQuestion];
    const totalQuestions = questions.length;

    const handleAnswer = async (index: number) => {
        if (selectedAnswer !== null) return;
        setSelectedAnswer(index);

        const isCorrect = question && index === question.correct;

        if (isCorrect) {
            setScore(score + 1);
            setAnsweredQuestions([...answeredQuestions, currentQuestion]);

            // Add XP (server-side)
            try {
                await addXP(10);
                // Also update local store
                addXPLocal(10);
            } catch (error) {
                console.error('Failed to add XP:', error);
                // Still update local store as fallback
                addXPLocal(10);
            }
        }
    };

    const nextQuestion = () => {
        if (currentQuestion < totalQuestions - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setSelectedAnswer(null);
        } else {
            setShowResult(true);
            // Update streak on quiz completion
            updateStreak().catch(console.error);
            updateStreakLocal();
        }
    };

    const resetQuiz = () => {
        setCurrentQuestion(0);
        setSelectedAnswer(null);
        setShowResult(false);
        setScore(0);
        setQuizStarted(false);
        setAnsweredQuestions([]);
    };

    if (!quizStarted) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-3xl font-bold mb-2">Mode Pratique</h1>
                    <p className="text-[var(--color-text-secondary)] mb-8">
                        Testez vos connaissances avec des quiz interactifs
                    </p>

                    {/* Subject Filter */}
                    <div className="mb-8">
                        <h2 className="text-lg font-semibold mb-4">Choisir une matière</h2>
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => setSelectedSubject(null)}
                                className={cn(
                                    'px-4 py-2 rounded-full text-sm font-medium transition-all',
                                    selectedSubject === null
                                        ? 'bg-[var(--color-primary)] text-white'
                                        : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700'
                                )}
                            >
                                Toutes
                            </button>
                            {SUBJECTS.map(subject => (
                                <button
                                    key={subject.id}
                                    onClick={() => setSelectedSubject(subject.id as SubjectId)}
                                    className={cn(
                                        'px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                                        selectedSubject === subject.id
                                            ? 'bg-[var(--color-primary)] text-white'
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-700'
                                    )}
                                >
                                    <span>{subject.icon}</span>
                                    {subject.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Quiz Options */}
                    <div className="grid md:grid-cols-2 gap-4 mb-8">
                        <Card
                            hover
                            className="cursor-pointer"
                            onClick={() => questions.length > 0 && setQuizStarted(true)}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                    <Brain className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Quiz Rapide</h3>
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                        {isLoading ? 'Chargement...' : `${questions.length} questions • ~${questions.length * 2} min`}
                                    </p>
                                </div>
                            </div>
                        </Card>

                        <Card hover className="cursor-pointer opacity-50">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                                    <Target className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Examen Blanc</h3>
                                    <p className="text-sm text-[var(--color-text-secondary)]">
                                        Conditions d&apos;examen • Bientôt
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Stats - Now using real data */}
                    <Card>
                        <h3 className="font-semibold mb-4">Vos statistiques</h3>
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                                <div className="text-2xl font-bold text-[var(--color-primary)]">
                                    {progress.subjectProgress.math.problemsSolved +
                                        progress.subjectProgress.physics.problemsSolved +
                                        progress.subjectProgress.chemistry.problemsSolved +
                                        progress.subjectProgress.svt.problemsSolved}
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Quiz complétés</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-green-500">{progress.xp} XP</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Points gagnés</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-amber-500">{progress.streak} 🔥</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Jours de suite</div>
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>
        );
    }

    if (showResult) {
        const percentage = Math.round((score / totalQuestions) * 100);
        const passed = percentage >= 60;
        const xpEarned = score * 10;

        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                >
                    <Card className="py-8">
                        <div className={cn(
                            'w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center',
                            passed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                        )}>
                            {passed ? (
                                <CheckCircle className="w-12 h-12 text-green-500" />
                            ) : (
                                <XCircle className="w-12 h-12 text-red-500" />
                            )}
                        </div>

                        <h2 className="text-2xl font-bold mb-2">
                            {passed ? 'Félicitations!' : 'Continuez à pratiquer!'}
                        </h2>
                        <p className="text-[var(--color-text-secondary)] mb-6">
                            Vous avez obtenu {score}/{totalQuestions} ({percentage}%)
                        </p>

                        <div className="flex items-center justify-center gap-4 mb-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-[var(--color-primary)]">+{xpEarned}</div>
                                <div className="text-sm text-[var(--color-text-secondary)]">XP gagnés</div>
                            </div>
                            <div className="w-px h-12 bg-[var(--color-border)]" />
                            <div className="text-center">
                                <div className="text-3xl font-bold text-amber-500">
                                    🔥 {progress.streak}
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Jours de suite</div>
                            </div>
                        </div>

                        <div className="flex gap-4 justify-center">
                            <Button variant="secondary" onClick={resetQuiz}>
                                Nouveau quiz
                            </Button>
                            <Button onClick={resetQuiz}>
                                Retour
                            </Button>
                        </div>
                    </Card>
                </motion.div>
            </div>
        );
    }

    if (isLoading || !question) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-8">
                <Card className="animate-pulse h-64 flex items-center justify-center">
                    <p className="text-[var(--color-text-secondary)]">Chargement des questions...</p>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestion}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                >
                    {/* Progress */}
                    <div className="mb-6">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-[var(--color-text-secondary)]">
                                Question {currentQuestion + 1}/{totalQuestions}
                            </span>
                            <span className="text-[var(--color-text-secondary)]">
                                Score: {score}/{currentQuestion + 1}
                            </span>
                        </div>
                        <ProgressBar value={((currentQuestion + 1) / totalQuestions) * 100} />
                    </div>

                    {/* Question Card */}
                    <Card className="mb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Badge variant={question.subject as 'math' | 'physics' | 'chemistry' | 'svt'}>
                                {SUBJECTS.find(s => s.id === question.subject)?.name}
                            </Badge>
                            <Badge>{question.topic}</Badge>
                            <Badge>{question.difficulty}</Badge>
                        </div>

                        <h2 className="text-xl font-semibold mb-6">{question.question}</h2>

                        <div className="space-y-3">
                            {question.options.map((option, i) => {
                                let bgClass = 'bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700';
                                let textClass = 'text-gray-900 dark:text-gray-100';

                                if (selectedAnswer !== null) {
                                    if (i === question.correct) {
                                        bgClass = 'bg-green-100 dark:bg-green-900/30 border-green-500';
                                        textClass = 'text-green-900 dark:text-green-100';
                                    } else if (i === selectedAnswer && i !== question.correct) {
                                        bgClass = 'bg-red-100 dark:bg-red-900/30 border-red-500';
                                        textClass = 'text-red-900 dark:text-red-100';
                                    }
                                }

                                return (
                                    <motion.button
                                        key={i}
                                        onClick={() => handleAnswer(i)}
                                        disabled={selectedAnswer !== null}
                                        whileHover={selectedAnswer === null ? { scale: 1.02 } : {}}
                                        whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                                        className={cn(
                                            'w-full p-4 rounded-xl text-left transition-all border-2 border-transparent',
                                            bgClass,
                                            textClass,
                                            selectedAnswer === null && 'cursor-pointer'
                                        )}
                                    >
                                        <span className="font-medium">{String.fromCharCode(65 + i)}.</span> {option}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* Explanation */}
                        {selectedAnswer !== null && question.explanation && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-4 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
                            >
                                <p className="text-sm font-semibold mb-1 text-blue-900 dark:text-blue-100">
                                    💡 Explication:
                                </p>
                                <p className="text-sm text-blue-800 dark:text-blue-200">
                                    {question.explanation}
                                </p>
                            </motion.div>
                        )}
                    </Card>

                    {/* Next Button */}
                    {selectedAnswer !== null && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-end"
                        >
                            <Button onClick={nextQuestion} className="flex items-center gap-2">
                                {currentQuestion < totalQuestions - 1 ? 'Question suivante' : 'Voir les résultats'}
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </motion.div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
