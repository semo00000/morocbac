'use client';

import { use, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle, BookOpen, Target, Bot } from 'lucide-react';
import { Button, Badge, ProgressBar } from '@/components/ui';
import { ContentRenderer } from '@/components/ui/MathRenderer';
import { TheorySectionComponent, ExerciseSectionComponent, AISolver } from '@/components';
import { cn } from '@/lib/utils';
import { getLessonContent } from '@/services';
import type { LessonContent } from '@/data/types';

type Params = Promise<{ subjectId: string; lessonId: string }>;

export default function LessonPage({ params }: { params: Params }) {
    const { subjectId, lessonId } = use(params);
    const [lesson, setLesson] = useState<LessonContent | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentSection, setCurrentSection] = useState(0);
    const [showHint, setShowHint] = useState(0);
    const [showSolution, setShowSolution] = useState(false);
    const [showAI, setShowAI] = useState(false);
    const [aiMinimized, setAIMinimized] = useState(false);

    useEffect(() => {
        getLessonContent(lessonId).then(data => {
            setLesson(data);
            setLoading(false);
        });
    }, [lessonId]);

    // Render content with proper LaTeX support
    const renderContent = (content: string) => {
        return <ContentRenderer content={content} />;
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
                    <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded" />
                </div>
            </div>
        );
    }

    if (!lesson) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Leçon non trouvée</h1>
                <Link href={`/subjects/${subjectId}`}>
                    <Button>Retour au chapitre</Button>
                </Link>
            </div>
        );
    }

    const section = lesson.sections[currentSection];
    const progress = ((currentSection + 1) / lesson.sections.length) * 100;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <Link
                    href={`/subjects/${subjectId}`}
                    className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)] mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Retour au chapitre
                </Link>

                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold">{lesson.title}</h1>
                    <Badge variant="math">Mathématiques</Badge>
                </div>

                <div className="flex items-center gap-4">
                    <ProgressBar value={progress} className="flex-1" />
                    <span className="text-sm text-[var(--color-text-secondary)]">
                        {currentSection + 1}/{lesson.sections.length}
                    </span>
                </div>
            </motion.div>

            {/* Section Navigation */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {lesson.sections.map((s, i) => (
                    <button
                        key={s.id}
                        onClick={() => {
                            setCurrentSection(i);
                            setShowHint(0);
                            setShowSolution(false);
                        }}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                            i === currentSection
                                ? 'bg-[var(--color-primary)] text-white'
                                : s.completed
                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        )}
                    >
                        {s.completed ? (
                            <CheckCircle className="w-4 h-4" />
                        ) : s.type === 'theory' ? (
                            <BookOpen className="w-4 h-4" />
                        ) : (
                            <Target className="w-4 h-4" />
                        )}
                        {s.title}
                    </button>
                ))}
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentSection}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                >
                    {section.type === 'theory' ? (
                        <TheorySectionComponent
                            section={section}
                            renderContent={renderContent}
                        />
                    ) : (
                        <ExerciseSectionComponent
                            section={section}
                            showHint={showHint}
                            setShowHint={setShowHint}
                            showSolution={showSolution}
                            setShowSolution={setShowSolution}
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
                <Button
                    variant="secondary"
                    onClick={() => {
                        setCurrentSection(Math.max(0, currentSection - 1));
                        setShowHint(0);
                        setShowSolution(false);
                    }}
                    disabled={currentSection === 0}
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Précédent
                </Button>

                {currentSection < lesson.sections.length - 1 ? (
                    <Button
                        onClick={() => {
                            setCurrentSection(currentSection + 1);
                            setShowHint(0);
                            setShowSolution(false);
                        }}
                    >
                        Suivant
                        <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                ) : (
                    <Button variant="accent">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Terminer la leçon
                    </Button>
                )}
            </div>

            {/* AI Helper Button (when AI is closed) */}
            {!showAI && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    onClick={() => setShowAI(true)}
                    className="fixed bottom-24 right-4 md:bottom-8 w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50"
                >
                    <Bot className="w-6 h-6" />
                </motion.button>
            )}

            {/* AI Solver Widget */}
            <AnimatePresence>
                {showAI && (
                    <AISolver
                        subject="Mathématiques"
                        context={`Leçon: ${lesson.title}, Section: ${section.title}`}
                        onClose={() => setShowAI(false)}
                        minimized={aiMinimized}
                        onToggleSize={() => setAIMinimized(!aiMinimized)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
