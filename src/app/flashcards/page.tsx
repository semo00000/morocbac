'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Brain, ChevronRight, Search,
    Zap, Repeat, Loader2
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Flashcard {
    id: string;
    front: string;
    back: string;
    nextReview: Date;
    interval: number;
    easeFactor: number;
    repetitions: number;
}

interface Deck {
    id: string;
    title: string;
    subject: string;
    cardCount: number;
    dueCount: number;
    mastery: number;
    isPublic: boolean;
    emoji: string;
    cards?: Flashcard[];
}

type ViewMode = 'decks' | 'review' | 'create';

export default function FlashcardsPage() {
    const [viewMode, setViewMode] = useState<ViewMode>('decks');
    const [decks, setDecks] = useState<Deck[]>([]);
    const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null);
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [stats, setStats] = useState({ reviewed: 0, correct: 0, xpEarned: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch flashcards from API
    useEffect(() => {
        async function fetchFlashcards() {
            try {
                setLoading(true);
                const response = await fetch('/api/flashcards');
                if (!response.ok) throw new Error('Failed to fetch flashcards');

                const data = await response.json();
                setDecks(data.decks || []);
                setError(null);
            } catch (err) {
                console.error('Error fetching flashcards:', err);
                setError('Impossible de charger les flashcards. Veuillez réessayer.');
            } finally {
                setLoading(false);
            }
        }

        fetchFlashcards();
    }, []);

    const currentCard = cards[currentCardIndex];
    const dueCards = cards.filter(c => new Date(c.nextReview) <= new Date());

    const handleRating = (quality: number) => {
        // SM-2 algorithm simplified
        const card = cards[currentCardIndex];
        let { easeFactor, interval, repetitions } = card;

        if (quality >= 3) {
            if (repetitions === 0) {
                interval = 1;
            } else if (repetitions === 1) {
                interval = 6;
            } else {
                interval = Math.round(interval * easeFactor);
            }
            repetitions++;
            easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
        } else {
            repetitions = 0;
            interval = 1;
        }

        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + interval);

        // Update card
        setCards(prev => prev.map((c, i) =>
            i === currentCardIndex
                ? { ...c, easeFactor, interval, repetitions, nextReview }
                : c
        ));

        // Update stats
        setStats(prev => ({
            reviewed: prev.reviewed + 1,
            correct: quality >= 3 ? prev.correct + 1 : prev.correct,
            xpEarned: prev.xpEarned + (quality >= 3 ? 10 : 2)
        }));

        // Next card
        setIsFlipped(false);
        if (currentCardIndex < dueCards.length - 1) {
            setTimeout(() => setCurrentCardIndex(currentCardIndex + 1), 300);
        } else {
            // Session complete
            setViewMode('decks');
            setCurrentCardIndex(0);
        }
    };

    const startReview = (deck: Deck) => {
        setSelectedDeck(deck);
        // Populate cards from deck.cards if available
        if (deck.cards && deck.cards.length > 0) {
            setCards(deck.cards);
        }
        setViewMode('review');
        setCurrentCardIndex(0);
        setIsFlipped(false);
        setStats({ reviewed: 0, correct: 0, xpEarned: 0 });
    };

    // Loading state
    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8 flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 mx-auto animate-spin text-cyan-500 mb-4" />
                    <p className="text-[var(--color-text-secondary)]">Chargement des flashcards...</p>
                </div>
            </div>
        );
    }

    // Decks View
    if (viewMode === 'decks') {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-6"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                            <Brain className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Flashcards</h1>
                            <p className="text-[var(--color-text-secondary)]">
                                Mémorise avec la répétition espacée
                            </p>
                        </div>
                    </div>
                    <Button onClick={() => setViewMode('create')}>
                        <Plus className="w-4 h-4 mr-2" />
                        Nouveau deck
                    </Button>
                </motion.div>

                {/* Stats Bar */}
                <Card className="p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-cyan-500">
                                    {decks.reduce((acc: number, d: Deck) => acc + d.dueCount, 0)}
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">À réviser</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-500">
                                    {decks.reduce((acc: number, d: Deck) => acc + d.cardCount, 0)}
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Cartes</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-500">
                                    {decks.length > 0 ? Math.round(decks.reduce((acc: number, d: Deck) => acc + d.mastery, 0) / decks.length) : 0}%
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">Maîtrise</div>
                            </div>
                        </div>
                        <Button variant="secondary" className="flex items-center gap-2">
                            <Repeat className="w-4 h-4" />
                            Révision rapide
                        </Button>
                    </div>
                </Card>

                {/* Search */}
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Rechercher un deck..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                    />
                </div>

                {/* Decks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {decks.filter((d: Deck) =>
                        d.title.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map((deck: Deck, index: number) => (
                        <motion.div
                            key={deck.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card
                                className="p-4 cursor-pointer hover:shadow-lg transition-all group"
                                hover
                                onClick={() => startReview(deck)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="text-4xl">{deck.emoji}</div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="font-semibold">{deck.title}</h3>
                                            {deck.dueCount > 0 && (
                                                <Badge variant="error">{deck.dueCount} due</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-[var(--color-text-secondary)]">
                                            {deck.cardCount} cartes
                                        </p>
                                        <div className="mt-2">
                                            <ProgressBar value={deck.mastery} size="sm" />
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[var(--color-primary)] transition-colors" />
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>
        );
    }

    // Review Mode
    if (viewMode === 'review') {
        return (
            <div className="max-w-lg mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <Button variant="ghost" onClick={() => setViewMode('decks')}>
                        ← Retour
                    </Button>
                    <div className="text-sm text-[var(--color-text-secondary)]">
                        {currentCardIndex + 1} / {dueCards.length}
                    </div>
                </div>

                {/* Progress */}
                <ProgressBar
                    value={(currentCardIndex / Math.max(dueCards.length, 1)) * 100}
                    className="mb-8"
                />

                {/* Flashcard */}
                <div className="perspective-1000 mb-8">
                    <motion.div
                        className="relative w-full h-64 cursor-pointer"
                        onClick={() => setIsFlipped(!isFlipped)}
                        style={{ transformStyle: 'preserve-3d' }}
                        animate={{ rotateY: isFlipped ? 180 : 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        {/* Front */}
                        <div
                            className="absolute inset-0 p-6 flex items-center justify-center rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg"
                            style={{ backfaceVisibility: 'hidden' }}
                        >
                            <div className="text-center">
                                <div className="text-sm text-[var(--color-text-secondary)] mb-4">
                                    Question
                                </div>
                                <div className="text-xl font-semibold">
                                    {currentCard?.front}
                                </div>
                                <div className="mt-6 text-sm text-[var(--color-text-secondary)]">
                                    Touche pour retourner
                                </div>
                            </div>
                        </div>

                        {/* Back */}
                        <div
                            className="absolute inset-0 p-6 flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20 border border-[var(--color-border)] shadow-lg"
                            style={{
                                backfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg)'
                            }}
                        >
                            <div className="text-center">
                                <div className="text-sm text-[var(--color-text-secondary)] mb-4">
                                    Réponse
                                </div>
                                <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                                    {currentCard?.back}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Rating Buttons (show after flip) */}
                <AnimatePresence>
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="space-y-3"
                        >
                            <p className="text-center text-sm text-[var(--color-text-secondary)] mb-4">
                                Comment était ta réponse?
                            </p>
                            <div className="grid grid-cols-4 gap-2">
                                <button
                                    onClick={() => handleRating(1)}
                                    className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 hover:bg-red-200 transition-colors"
                                >
                                    <div className="text-xl mb-1">😵</div>
                                    <div className="text-xs font-medium text-red-600">Oublié</div>
                                </button>
                                <button
                                    onClick={() => handleRating(2)}
                                    className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30 hover:bg-orange-200 transition-colors"
                                >
                                    <div className="text-xl mb-1">😓</div>
                                    <div className="text-xs font-medium text-orange-600">Difficile</div>
                                </button>
                                <button
                                    onClick={() => handleRating(4)}
                                    className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30 hover:bg-green-200 transition-colors"
                                >
                                    <div className="text-xl mb-1">😊</div>
                                    <div className="text-xs font-medium text-green-600">Bien</div>
                                </button>
                                <button
                                    onClick={() => handleRating(5)}
                                    className="p-3 rounded-xl bg-cyan-100 dark:bg-cyan-900/30 hover:bg-cyan-200 transition-colors"
                                >
                                    <div className="text-xl mb-1">🤩</div>
                                    <div className="text-xs font-medium text-cyan-600">Facile!</div>
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Stats */}
                <Card className="mt-8 p-4">
                    <div className="flex items-center justify-around">
                        <div className="text-center">
                            <div className="text-lg font-bold">{stats.reviewed}</div>
                            <div className="text-xs text-[var(--color-text-secondary)]">Révisées</div>
                        </div>
                        <div className="text-center">
                            <div className="text-lg font-bold text-green-500">{stats.correct}</div>
                            <div className="text-xs text-[var(--color-text-secondary)]">Correctes</div>
                        </div>
                        <div className="text-center">
                            <div className="flex items-center gap-1 text-lg font-bold text-amber-500">
                                <Zap className="w-4 h-4" />
                                {stats.xpEarned}
                            </div>
                            <div className="text-xs text-[var(--color-text-secondary)]">XP</div>
                        </div>
                    </div>
                </Card>
            </div>
        );
    }

    // Create Mode
    return (
        <div className="max-w-lg mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <Button variant="ghost" onClick={() => setViewMode('decks')}>
                    ← Retour
                </Button>
                <h2 className="font-semibold">Nouveau Deck</h2>
                <div />
            </div>

            <Card className="p-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Nom du deck</label>
                        <input
                            type="text"
                            placeholder="Ex: Formules de trigonométrie"
                            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Matière</label>
                        <select className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]">
                            <option value="math">Mathématiques</option>
                            <option value="physics">Physique</option>
                            <option value="chemistry">Chimie</option>
                            <option value="svt">SVT</option>
                        </select>
                    </div>
                    <Button className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Créer le deck
                    </Button>
                </div>
            </Card>
        </div>
    );
}
