'use client';

import { use, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Clock, BookOpen, CheckCircle, Lock } from 'lucide-react';
import { Card, Badge, ProgressBar, Button } from '@/components/ui';
import { SUBJECTS, cn, type SubjectId } from '@/lib/utils';
import { useUserStore } from '@/lib/store';
import { getLessons } from '@/services';
import type { Lesson } from '@/data/types';

type Params = Promise<{ subjectId: string }>;

export default function SubjectPage({ params }: { params: Params }) {
    const { subjectId } = use(params);
    const { progress } = useUserStore();
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(true);

    const subject = SUBJECTS.find(s => s.id === subjectId);

    useEffect(() => {
        if (subject) {
            getLessons(subject.id as SubjectId).then(data => {
                setLessons(data);
                setLoading(false);
            });
        }
    }, [subject]);

    if (!subject) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Matière non trouvée</h1>
                <Link href="/subjects">
                    <Button>Retour aux matières</Button>
                </Link>
            </div>
        );
    }

    const subjectProgress = progress.subjectProgress[subject.id as SubjectId];

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <Link
                    href="/subjects"
                    className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text)] mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Retour aux matières
                </Link>

                <div className={cn(
                    'rounded-2xl p-6 md:p-8 bg-gradient-to-br text-white',
                    subject.gradient
                )}>
                    <div className="flex items-start justify-between">
                        <div>
                            <span className="text-5xl mb-4 block">{subject.icon}</span>
                            <h1 className="text-3xl font-bold mb-2">{subject.name}</h1>
                            <p className="text-white/80">
                                {lessons.length} chapitres • {lessons.reduce((acc, l) => acc + l.lessonCount, 0)} leçons
                            </p>
                        </div>
                        <div className="text-right">
                            <div className="text-4xl font-bold">{subjectProgress?.masteryScore || 0}%</div>
                            <div className="text-sm text-white/80">Maîtrise</div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <div className="flex justify-between text-sm mb-2">
                            <span>Progression globale</span>
                            <span>{subjectProgress?.lessonsCompleted || 0} leçons complétées</span>
                        </div>
                        <ProgressBar
                            value={subjectProgress?.masteryScore || 0}
                            variant="light"
                            size="lg"
                        />
                    </div>
                </div>
            </motion.div>

            {/* Lessons Grid */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold">Chapitres</h2>

                {loading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3].map(i => (
                            <Card key={i} className="animate-pulse h-24" />
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {lessons.map((lesson, i) => (
                            <motion.div
                                key={lesson.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link href={lesson.unlocked ? `/subjects/${subjectId}/${lesson.id}` : '#'}>
                                    <Card
                                        hover={lesson.unlocked}
                                        className={cn(
                                            'flex items-center gap-4',
                                            !lesson.unlocked && 'opacity-60 cursor-not-allowed'
                                        )}
                                    >
                                        <div className={cn(
                                            'w-14 h-14 rounded-xl flex items-center justify-center',
                                            lesson.completed ? 'bg-green-100 dark:bg-green-900/30' :
                                                lesson.unlocked ? `bg-gradient-to-br ${subject.gradient}` :
                                                    'bg-gray-100 dark:bg-gray-800'
                                        )}>
                                            {lesson.completed ? (
                                                <CheckCircle className="w-6 h-6 text-green-500" />
                                            ) : lesson.unlocked ? (
                                                <span className="text-white text-2xl">{i + 1}</span>
                                            ) : (
                                                <Lock className="w-5 h-5 text-gray-400" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-semibold truncate">{lesson.title}</h3>
                                                <Badge variant={
                                                    lesson.difficulty === 'Avancé' ? 'warning' : 'default'
                                                }>
                                                    {lesson.difficulty}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-[var(--color-text-secondary)] truncate">
                                                {lesson.description}
                                            </p>
                                            <div className="flex items-center gap-4 mt-2 text-xs text-[var(--color-text-secondary)]">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {lesson.duration} min
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <BookOpen className="w-3 h-3" />
                                                    {lesson.lessonCount} leçons
                                                </span>
                                            </div>
                                        </div>

                                        {lesson.unlocked && lesson.progress > 0 && (
                                            <div className="w-20">
                                                <ProgressBar value={lesson.progress} size="sm" />
                                                <span className="text-xs text-[var(--color-text-secondary)] mt-1 block text-right">
                                                    {lesson.progress}%
                                                </span>
                                            </div>
                                        )}
                                    </Card>
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
