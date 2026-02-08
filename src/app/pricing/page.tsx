'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Check, X, Zap, BookOpen, Brain, MessageSquare, Trophy, Star, Crown } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { cn } from '@/lib/utils';

interface PlanFeature {
    name: string;
    free: boolean | string;
    pro: boolean | string;
    premium: boolean | string;
}

const features: PlanFeature[] = [
    { name: 'Accès aux leçons de base', free: true, pro: true, premium: true },
    { name: 'Quiz d\'entraînement', free: '10/jour', pro: 'Illimité', premium: 'Illimité' },
    { name: 'Assistant IA', free: '5 questions/jour', pro: '50/jour', premium: 'Illimité' },
    { name: 'Toutes les matières', free: false, pro: true, premium: true },
    { name: 'Examens blancs', free: false, pro: true, premium: true },
    { name: 'Corrections détaillées', free: false, pro: true, premium: true },
    { name: 'Mode hors-ligne', free: false, pro: true, premium: true },
    { name: 'Suivi de progression avancé', free: false, pro: true, premium: true },
    { name: 'Tutorat personnalisé', free: false, pro: false, premium: true },
    { name: 'Sessions de révision 1-à-1', free: false, pro: false, premium: '2/mois' },
    { name: 'Support prioritaire', free: false, pro: false, premium: true },
];

const plans = [
    {
        id: 'free',
        name: 'Gratuit',
        price: 0,
        period: '',
        description: 'Parfait pour commencer',
        icon: BookOpen,
        color: 'from-gray-500 to-gray-600',
        popular: false,
    },
    {
        id: 'pro',
        name: 'Pro',
        price: 49,
        period: '/mois',
        description: 'Pour une préparation sérieuse',
        icon: Zap,
        color: 'from-purple-500 to-pink-500',
        popular: true,
    },
    {
        id: 'premium',
        name: 'Premium',
        price: 99,
        period: '/mois',
        description: 'La réussite garantie',
        icon: Crown,
        color: 'from-amber-500 to-orange-500',
        popular: false,
    },
];

function FeatureCheck({ value }: { value: boolean | string }) {
    if (value === true) {
        return <Check className="w-5 h-5 text-green-500" />;
    }
    if (value === false) {
        return <X className="w-5 h-5 text-gray-300" />;
    }
    return <span className="text-sm font-medium text-[var(--color-primary)]">{value}</span>;
}

export default function PricingPage() {
    return (
        <div className="min-h-screen px-4 py-12">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        Choisis ton plan de{' '}
                        <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
                            réussite
                        </span>
                    </h1>
                    <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
                        Investis dans ton avenir. Tous les plans incluent l&apos;accès à notre plateforme
                        primée utilisée par +10,000 élèves marocains.
                    </p>
                </motion.div>

                {/* Pricing Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-16">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className={cn(
                                'relative rounded-3xl overflow-hidden',
                                plan.popular && 'md:-mt-4 md:mb-4'
                            )}
                        >
                            {plan.popular && (
                                <div className="absolute top-0 left-0 right-0 text-center py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold">
                                    <Star className="w-4 h-4 inline mr-1" />
                                    Le plus populaire
                                </div>
                            )}
                            <Card className={cn(
                                'h-full flex flex-col',
                                plan.popular && 'pt-10 border-2 border-purple-500'
                            )}>
                                <div className="p-6 flex-1">
                                    <div className={cn(
                                        'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-white mb-4',
                                        plan.color
                                    )}>
                                        <plan.icon className="w-6 h-6" />
                                    </div>

                                    <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                                    <p className="text-sm text-[var(--color-text-secondary)] mb-4">
                                        {plan.description}
                                    </p>

                                    <div className="mb-6">
                                        <span className="text-4xl font-bold">{plan.price} DH</span>
                                        <span className="text-[var(--color-text-secondary)]">{plan.period}</span>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {features.slice(0, 6).map((feature, i) => {
                                            const value = plan.id === 'free' ? feature.free
                                                : plan.id === 'pro' ? feature.pro
                                                    : feature.premium;
                                            return (
                                                <div key={i} className="flex items-center gap-3">
                                                    <FeatureCheck value={value} />
                                                    <span className={cn(
                                                        'text-sm',
                                                        value ? 'text-[var(--color-text)]' : 'text-gray-400'
                                                    )}>
                                                        {feature.name}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="p-6 pt-0">
                                    <Button
                                        className="w-full"
                                        variant={plan.popular ? 'primary' : 'secondary'}
                                    >
                                        {plan.price === 0 ? 'Commencer gratuitement' : 'Choisir ce plan'}
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Feature Comparison Table */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <h2 className="text-2xl font-bold text-center mb-8">Comparaison complète</h2>
                    <Card className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-[var(--color-border)]">
                                        <th className="text-left p-4 font-semibold">Fonctionnalité</th>
                                        <th className="text-center p-4 font-semibold">Gratuit</th>
                                        <th className="text-center p-4 font-semibold bg-purple-50 dark:bg-purple-900/20">Pro</th>
                                        <th className="text-center p-4 font-semibold">Premium</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {features.map((feature, i) => (
                                        <tr key={i} className="border-b border-[var(--color-border)] last:border-0">
                                            <td className="p-4 text-sm">{feature.name}</td>
                                            <td className="p-4 text-center"><FeatureCheck value={feature.free} /></td>
                                            <td className="p-4 text-center bg-purple-50 dark:bg-purple-900/20">
                                                <FeatureCheck value={feature.pro} />
                                            </td>
                                            <td className="p-4 text-center"><FeatureCheck value={feature.premium} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </motion.div>

                {/* Trust Badges */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-16 text-center"
                >
                    <div className="flex flex-wrap justify-center gap-8 mb-8">
                        <div className="flex items-center gap-2">
                            <Trophy className="w-6 h-6 text-amber-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">+10,000 élèves</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Star className="w-6 h-6 text-amber-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">4.9/5 étoiles</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Brain className="w-6 h-6 text-purple-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">IA dernière génération</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MessageSquare className="w-6 h-6 text-green-500" />
                            <span className="text-sm text-[var(--color-text-secondary)]">Support 24/7</span>
                        </div>
                    </div>

                    <p className="text-sm text-[var(--color-text-secondary)]">
                        💳 Paiement sécurisé par CMI • Annulation à tout moment • Satisfait ou remboursé 7 jours
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
