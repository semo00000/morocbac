'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    ChevronRight, BookOpen, Target, Clock, Users, Sparkles, Check
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    icon: string;
}

const STEPS: OnboardingStep[] = [
    { id: 'welcome', title: 'Bienvenue sur MorocBac!', description: 'La plateforme qui va te faire réussir ton BAC', icon: '🎓' },
    { id: 'level', title: 'Ton niveau', description: 'Choisis ta filière pour personnaliser ton parcours', icon: '📚' },
    { id: 'goals', title: 'Tes objectifs', description: 'Fixe tes objectifs quotidiens', icon: '🎯' },
    { id: 'subjects', title: 'Tes matières', description: 'Sélectionne les matières à prioriser', icon: '📐' },
    { id: 'ready', title: 'Tu es prêt!', description: 'Commence ton aventure', icon: '🚀' },
];

const LEVELS = [
    { id: 'sma', name: '2ème Bac Sciences Mathématiques A', icon: '🧮' },
    { id: 'smb', name: '2ème Bac Sciences Mathématiques B', icon: '📊' },
    { id: 'sp', name: '2ème Bac Sciences Physiques', icon: '⚛️' },
    { id: 'svt', name: '2ème Bac SVT', icon: '🧬' },
];

const SUBJECTS = [
    { id: 'math', name: 'Mathématiques', icon: '📐', color: 'from-purple-500 to-indigo-500' },
    { id: 'physics', name: 'Physique', icon: '⚛️', color: 'from-blue-500 to-cyan-500' },
    { id: 'chemistry', name: 'Chimie', icon: '⚗️', color: 'from-green-500 to-emerald-500' },
    { id: 'svt', name: 'SVT', icon: '🧬', color: 'from-amber-500 to-orange-500' },
];

export default function OnboardingPage() {
    const router = useRouter();
    const { setUser } = useUserStore();
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
    const [dailyGoal, setDailyGoal] = useState(30);
    const [selectedSubjects, setSelectedSubjects] = useState<string[]>(['math']);

    const step = STEPS[currentStep];
    const progress = ((currentStep + 1) / STEPS.length) * 100;

    const nextStep = () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            // Complete onboarding
            router.push('/dashboard');
        }
    };

    const toggleSubject = (subjectId: string) => {
        setSelectedSubjects(prev =>
            prev.includes(subjectId)
                ? prev.filter(s => s !== subjectId)
                : [...prev, subjectId]
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
            <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full max-w-lg"
            >
                {/* Progress */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-[var(--color-text-secondary)]">
                            Étape {currentStep + 1} sur {STEPS.length}
                        </span>
                        <span className="text-sm font-medium">{Math.round(progress)}%</span>
                    </div>
                    <ProgressBar value={progress} />
                </div>

                <Card className="p-8">
                    {/* Welcome Step */}
                    {step.id === 'welcome' && (
                        <div className="text-center">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="text-7xl mb-6"
                            >
                                {step.icon}
                            </motion.div>
                            <h1 className="text-3xl font-bold mb-4">{step.title}</h1>
                            <p className="text-lg text-[var(--color-text-secondary)] mb-8">
                                {step.description}
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                    <BookOpen className="w-8 h-8 text-purple-500" />
                                    <div className="text-left">
                                        <div className="font-medium">Cours structurés</div>
                                        <div className="text-sm text-[var(--color-text-secondary)]">Programme marocain officiel</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                    <Target className="w-8 h-8 text-blue-500" />
                                    <div className="text-left">
                                        <div className="font-medium">Exercices corrigés</div>
                                        <div className="text-sm text-[var(--color-text-secondary)]">Annales BAC + exercices</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                                    <Sparkles className="w-8 h-8 text-amber-500" />
                                    <div className="text-left">
                                        <div className="font-medium">IA Tutor</div>
                                        <div className="text-sm text-[var(--color-text-secondary)]">Aide instantanée 24/7</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Level Step */}
                    {step.id === 'level' && (
                        <div>
                            <div className="text-center mb-8">
                                <div className="text-5xl mb-4">{step.icon}</div>
                                <h1 className="text-2xl font-bold mb-2">{step.title}</h1>
                                <p className="text-[var(--color-text-secondary)]">{step.description}</p>
                            </div>
                            <div className="space-y-3">
                                {LEVELS.map((level) => (
                                    <button
                                        key={level.id}
                                        onClick={() => setSelectedLevel(level.id)}
                                        className={cn(
                                            'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                                            selectedLevel === level.id
                                                ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                                : 'border-[var(--color-border)] hover:border-gray-400'
                                        )}
                                    >
                                        <span className="text-2xl">{level.icon}</span>
                                        <span className="font-medium text-left flex-1">{level.name}</span>
                                        {selectedLevel === level.id && (
                                            <Check className="w-5 h-5 text-[var(--color-primary)]" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Goals Step */}
                    {step.id === 'goals' && (
                        <div>
                            <div className="text-center mb-8">
                                <div className="text-5xl mb-4">{step.icon}</div>
                                <h1 className="text-2xl font-bold mb-2">{step.title}</h1>
                                <p className="text-[var(--color-text-secondary)]">
                                    Combien de temps peux-tu étudier par jour?
                                </p>
                            </div>
                            <div className="space-y-6">
                                <div className="text-center">
                                    <div className="text-5xl font-bold text-[var(--color-primary)] mb-2">
                                        {dailyGoal} min
                                    </div>
                                    <div className="text-sm text-[var(--color-text-secondary)]">par jour</div>
                                </div>
                                <input
                                    type="range"
                                    min="15"
                                    max="120"
                                    step="15"
                                    value={dailyGoal}
                                    onChange={(e) => setDailyGoal(parseInt(e.target.value))}
                                    className="w-full h-3 rounded-full appearance-none bg-gray-200 dark:bg-gray-700 cursor-pointer"
                                />
                                <div className="flex justify-between text-sm text-[var(--color-text-secondary)]">
                                    <span>15 min</span>
                                    <span>60 min</span>
                                    <span>120 min</span>
                                </div>
                                <div className="grid grid-cols-3 gap-3 mt-6">
                                    {[
                                        { min: 15, label: 'Léger', icon: '🌱' },
                                        { min: 45, label: 'Modéré', icon: '📚' },
                                        { min: 90, label: 'Intensif', icon: '🔥' },
                                    ].map((preset) => (
                                        <button
                                            key={preset.min}
                                            onClick={() => setDailyGoal(preset.min)}
                                            className={cn(
                                                'p-3 rounded-xl text-center transition-all',
                                                dailyGoal === preset.min
                                                    ? 'bg-[var(--color-primary)] text-white'
                                                    : 'bg-gray-100 dark:bg-gray-800'
                                            )}
                                        >
                                            <div className="text-2xl mb-1">{preset.icon}</div>
                                            <div className="text-sm font-medium">{preset.label}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Subjects Step */}
                    {step.id === 'subjects' && (
                        <div>
                            <div className="text-center mb-8">
                                <div className="text-5xl mb-4">{step.icon}</div>
                                <h1 className="text-2xl font-bold mb-2">{step.title}</h1>
                                <p className="text-[var(--color-text-secondary)]">
                                    Quelles matières veux-tu travailler en priorité?
                                </p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {SUBJECTS.map((subject) => (
                                    <button
                                        key={subject.id}
                                        onClick={() => toggleSubject(subject.id)}
                                        className={cn(
                                            'p-4 rounded-xl border-2 transition-all relative overflow-hidden',
                                            selectedSubjects.includes(subject.id)
                                                ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                                                : 'border-[var(--color-border)] hover:border-gray-400'
                                        )}
                                    >
                                        <div className={cn(
                                            'w-12 h-12 rounded-xl mx-auto mb-2 flex items-center justify-center text-2xl bg-gradient-to-br',
                                            subject.color
                                        )}>
                                            {subject.icon}
                                        </div>
                                        <div className="font-medium text-sm">{subject.name}</div>
                                        {selectedSubjects.includes(subject.id) && (
                                            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                                                <Check className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Ready Step */}
                    {step.id === 'ready' && (
                        <div className="text-center">
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                className="text-7xl mb-6"
                            >
                                {step.icon}
                            </motion.div>
                            <h1 className="text-3xl font-bold mb-4">Tu es prêt!</h1>
                            <p className="text-lg text-[var(--color-text-secondary)] mb-8">
                                Ton parcours personnalisé t'attend
                            </p>
                            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 p-6 rounded-2xl mb-8">
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div>
                                        <div className="text-2xl font-bold text-purple-600">{dailyGoal}</div>
                                        <div className="text-sm text-[var(--color-text-secondary)]">min/jour</div>
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-indigo-600">{selectedSubjects.length}</div>
                                        <div className="text-sm text-[var(--color-text-secondary)]">matières</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="mt-8">
                        <Button
                            className="w-full"
                            size="lg"
                            onClick={nextStep}
                            disabled={step.id === 'level' && !selectedLevel}
                        >
                            {step.id === 'ready' ? 'Commencer' : 'Continuer'}
                            <ChevronRight className="w-5 h-5 ml-2" />
                        </Button>
                        {currentStep > 0 && step.id !== 'ready' && (
                            <button
                                onClick={() => setCurrentStep(currentStep - 1)}
                                className="w-full text-center text-sm text-[var(--color-text-secondary)] mt-4 hover:text-[var(--color-primary)]"
                            >
                                Retour
                            </button>
                        )}
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}
