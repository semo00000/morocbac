'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AdBannerProps {
    variant?: 'top' | 'sidebar' | 'inline';
    className?: string;
}

// Simple non-intrusive ads - can be replaced with real ad network later
const promoContent = [
    {
        id: 1,
        title: '🚀 Passe à Pro!',
        text: 'Accès illimité à tous les quiz et à l\'IA',
        cta: 'Voir les offres',
        href: '/pricing',
        color: 'from-purple-500 to-pink-500',
    },
    {
        id: 2,
        title: '📚 Nouveau: SVT',
        text: 'Toutes les leçons de SVT maintenant disponibles',
        cta: 'Explorer',
        href: '/subjects/svt',
        color: 'from-green-500 to-teal-500',
    },
    {
        id: 3,
        title: '🧠 Assistant IA',
        text: 'Pose tes questions et obtiens des réponses instantanées',
        cta: 'Essayer',
        href: '/subjects/math/suites-numeriques',
        color: 'from-amber-500 to-orange-500',
    },
];

export function AdBanner({ variant = 'inline', className }: AdBannerProps) {
    const [currentPromo, setCurrentPromo] = useState(0);
    const [dismissed, setDismissed] = useState(false);

    // Rotate promos every 10 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentPromo((prev) => (prev + 1) % promoContent.length);
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    if (dismissed) return null;

    const promo = promoContent[currentPromo];

    if (variant === 'top') {
        return (
            <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className={cn(
                    `bg-gradient-to-r ${promo.color} text-white py-2 px-4`,
                    className
                )}
            >
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="font-medium">{promo.title}</span>
                        <span className="hidden sm:inline text-white/80">{promo.text}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={promo.href}
                            className="text-sm font-medium bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors"
                        >
                            {promo.cta}
                        </Link>
                        <button
                            onClick={() => setDismissed(true)}
                            className="p-1 hover:bg-white/20 rounded transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    if (variant === 'sidebar') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                    'rounded-xl p-4 bg-gradient-to-br text-white',
                    promo.color,
                    className
                )}
            >
                <div className="flex justify-between items-start mb-2">
                    <span className="font-bold">{promo.title}</span>
                    <button
                        onClick={() => setDismissed(true)}
                        className="p-0.5 hover:bg-white/20 rounded transition-colors"
                    >
                        <X className="w-3 h-3" />
                    </button>
                </div>
                <p className="text-sm text-white/80 mb-3">{promo.text}</p>
                <Link
                    href={promo.href}
                    className="inline-flex items-center gap-1 text-sm font-medium bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors"
                >
                    {promo.cta}
                    <ExternalLink className="w-3 h-3" />
                </Link>
            </motion.div>
        );
    }

    // Inline variant
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                'rounded-xl p-4 bg-gradient-to-r flex items-center justify-between text-white',
                promo.color,
                className
            )}
        >
            <div className="flex items-center gap-4">
                <span className="font-medium">{promo.title}</span>
                <span className="text-sm text-white/80 hidden sm:inline">{promo.text}</span>
            </div>
            <div className="flex items-center gap-2">
                <Link
                    href={promo.href}
                    className="text-sm font-medium bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors"
                >
                    {promo.cta}
                </Link>
                <button
                    onClick={() => setDismissed(true)}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
}
