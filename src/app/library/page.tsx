'use client';

import { motion } from 'framer-motion';
import { Library } from 'lucide-react';
import ContentBrowser from '@/components/content/ContentBrowser';

export default function LibraryPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                        <Library className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Bibliothèque de Contenu</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Parcourez tous les cours et exercices du BAC
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Content Browser Component */}
            <ContentBrowser />
        </div>
    );
}
