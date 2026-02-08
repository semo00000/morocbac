'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, CheckCircle, Target, MessageSquare, BookOpen } from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';
import type { Section, TheorySection, ExerciseSection } from '@/data/types';

interface TheorySectionProps {
    section: TheorySection;
    renderContent: (content: string) => React.ReactNode;
}

export function TheorySectionComponent({ section, renderContent }: TheorySectionProps) {
    return (
        <Card className="prose dark:prose-invert max-w-none">
            <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-5 h-5 text-[var(--color-primary)]" />
                <span className="text-sm font-medium text-[var(--color-primary)]">Théorie</span>
            </div>
            {renderContent(section.content)}
        </Card>
    );
}

interface ExerciseSectionProps {
    section: ExerciseSection;
    showHint: number;
    setShowHint: (n: number) => void;
    showSolution: boolean;
    setShowSolution: (b: boolean) => void;
}

export function ExerciseSectionComponent({
    section,
    showHint,
    setShowHint,
    showSolution,
    setShowSolution,
}: ExerciseSectionProps) {
    // Handle both structured data (problem/hints/solution) and raw content
    const hasStructuredData = section.problem || (section.hints && section.hints.length > 0);
    const displayContent = section.problem || (section as unknown as { content?: string }).content || section.title;
    const hints = section.hints || [];
    const solution = section.solution || '';

    return (
        <div className="space-y-4">
            <Card>
                <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-[var(--color-accent)]" />
                    <span className="text-sm font-medium text-[var(--color-accent)]">Exercice</span>
                </div>
                <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mb-4 whitespace-pre-wrap">
                    <p className="font-medium">{displayContent}</p>
                </div>

                {/* Hints - only show if we have structured hints */}
                {hints.length > 0 && (
                    <HintSystem
                        hints={hints}
                        showHint={showHint}
                        setShowHint={setShowHint}
                    />
                )}

                {/* Solution - only show if we have a solution */}
                {solution && (
                    <SolutionToggle
                        solution={solution}
                        showSolution={showSolution}
                        setShowSolution={setShowSolution}
                    />
                )}
            </Card>

            <AIHelperCard />
        </div>
    );
}

interface HintSystemProps {
    hints: string[];
    showHint: number;
    setShowHint: (n: number) => void;
}

export function HintSystem({ hints, showHint, setShowHint }: HintSystemProps) {
    return (
        <div className="space-y-2 mb-4">
            <button
                onClick={() => setShowHint(Math.min(showHint + 1, hints.length))}
                className="flex items-center gap-2 text-sm text-[var(--color-accent)] hover:underline"
                disabled={showHint >= hints.length}
            >
                <Lightbulb className="w-4 h-4" />
                {showHint < hints.length ? 'Afficher un indice' : 'Tous les indices affichés'}
            </button>

            {showHint > 0 && (
                <div className="space-y-2">
                    {hints.slice(0, showHint).map((hint, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-sm"
                        >
                            <span className="font-medium">Indice {i + 1}:</span> {hint}
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}

interface SolutionToggleProps {
    solution: string;
    showSolution: boolean;
    setShowSolution: (b: boolean) => void;
}

export function SolutionToggle({ solution, showSolution, setShowSolution }: SolutionToggleProps) {
    return (
        <div>
            <button
                onClick={() => setShowSolution(!showSolution)}
                className="flex items-center gap-2 text-sm text-green-600 hover:underline"
            >
                <CheckCircle className="w-4 h-4" />
                {showSolution ? 'Masquer la solution' : 'Afficher la solution'}
            </button>

            {showSolution && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-2 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
                >
                    <h4 className="font-semibold mb-2">Solution:</h4>
                    <p className="font-mono">{solution}</p>
                </motion.div>
            )}
        </div>
    );
}

export function AIHelperCard() {
    return (
        <Card className="border-2 border-dashed border-[var(--color-primary)]/30">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-accent)] flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                    <h4 className="font-semibold">Besoin d&apos;aide?</h4>
                    <p className="text-sm text-[var(--color-text-secondary)]">
                        Demandez à notre IA une explication détaillée
                    </p>
                </div>
                <Button size="sm">Demander à l&apos;IA</Button>
            </div>
        </Card>
    );
}
