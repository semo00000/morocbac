'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { SubjectCard } from '@/components/ui';
import { SUBJECTS } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

export default function SubjectsPage() {
    const { progress } = useUserStore();

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-bold mb-2">Matières</h1>
                <p className="text-[var(--color-text-secondary)] mb-8">
                    Choisissez une matière pour commencer votre apprentissage
                </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 gap-6">
                {SUBJECTS.map((subject, i) => (
                    <motion.div
                        key={subject.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Link href={`/subjects/${subject.id}`}>
                            <SubjectCard
                                subject={subject}
                                progress={progress.subjectProgress[subject.id]?.masteryScore || 0}
                            />
                        </Link>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
