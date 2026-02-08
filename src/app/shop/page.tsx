'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, Sparkles, Check, Lock, Crown,
    Palette, Award, Zap, Star, Gift
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

interface ShopItem {
    id: string;
    name: string;
    description: string;
    category: 'avatar' | 'theme' | 'badge' | 'effect' | 'booster';
    price: number;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    preview: string; // emoji or color
    owned: boolean;
    equipped?: boolean;
}

// Mock shop items
const SHOP_ITEMS: ShopItem[] = [
    // Avatars
    { id: 'avatar-1', name: 'Scholar', description: 'Montre ton côté intellectuel', category: 'avatar', price: 100, rarity: 'common', preview: '🎓', owned: true, equipped: true },
    { id: 'avatar-2', name: 'Einstein', description: 'Le génie des maths', category: 'avatar', price: 300, rarity: 'rare', preview: '👨‍🔬', owned: false },
    { id: 'avatar-3', name: 'Ninja', description: 'Maître de la concentration', category: 'avatar', price: 500, rarity: 'epic', preview: '🥷', owned: false },
    { id: 'avatar-4', name: 'Dragon', description: 'Le pouvoir légendaire', category: 'avatar', price: 1000, rarity: 'legendary', preview: '🐉', owned: false },

    // Themes
    { id: 'theme-1', name: 'Sunset', description: 'Couleurs chaudes du coucher de soleil', category: 'theme', price: 250, rarity: 'rare', preview: '#ff7b00', owned: false },
    { id: 'theme-2', name: 'Ocean', description: 'Bleu profond comme l\'océan', category: 'theme', price: 250, rarity: 'rare', preview: '#0077be', owned: true },
    { id: 'theme-3', name: 'Galaxy', description: 'Les étoiles à portée de main', category: 'theme', price: 750, rarity: 'epic', preview: '#663399', owned: false },
    { id: 'theme-4', name: 'Gold', description: 'Le prestige ultime', category: 'theme', price: 1500, rarity: 'legendary', preview: '#ffd700', owned: false },

    // Badges
    { id: 'badge-1', name: 'Early Bird', description: 'Premier utilisateur', category: 'badge', price: 0, rarity: 'rare', preview: '🐦', owned: true },
    { id: 'badge-2', name: 'Math Master', description: 'Maître des maths', category: 'badge', price: 400, rarity: 'epic', preview: '🧮', owned: false },
    { id: 'badge-3', name: 'Legend', description: 'Statut légendaire', category: 'badge', price: 2000, rarity: 'legendary', preview: '👑', owned: false },

    // Effects
    { id: 'effect-1', name: 'Sparkle', description: 'Effet brillant sur ton profil', category: 'effect', price: 350, rarity: 'rare', preview: '✨', owned: false },
    { id: 'effect-2', name: 'Fire', description: 'Profile en feu!', category: 'effect', price: 600, rarity: 'epic', preview: '🔥', owned: false },

    // Boosters
    { id: 'booster-1', name: '2x XP (1h)', description: 'Double tes XP pendant 1 heure', category: 'booster', price: 200, rarity: 'common', preview: '⚡', owned: false },
    { id: 'booster-2', name: '2x XP (24h)', description: 'Double tes XP pendant 24 heures', category: 'booster', price: 500, rarity: 'rare', preview: '⚡⚡', owned: false },
];

const rarityColors = {
    common: 'bg-gray-100 text-gray-700 border-gray-300',
    rare: 'bg-blue-100 text-blue-700 border-blue-300',
    epic: 'bg-purple-100 text-purple-700 border-purple-300',
    legendary: 'bg-amber-100 text-amber-700 border-amber-300 ring-2 ring-amber-400'
};

const rarityGlow = {
    common: '',
    rare: 'shadow-blue-200',
    epic: 'shadow-purple-200',
    legendary: 'shadow-amber-200 shadow-lg'
};

type Category = 'all' | 'avatar' | 'theme' | 'badge' | 'effect' | 'booster';

export default function ShopPage() {
    const [category, setCategory] = useState<Category>('all');
    const [items, setItems] = useState<ShopItem[]>(SHOP_ITEMS);
    const [showPurchaseModal, setShowPurchaseModal] = useState<ShopItem | null>(null);
    const [purchasing, setPurchasing] = useState(false);

    const { progress } = useUserStore();
    const userXP = progress?.xp ?? 1250;

    const filteredItems = category === 'all'
        ? items
        : items.filter(i => i.category === category);

    const ownedCount = items.filter(i => i.owned).length;

    const handlePurchase = async (item: ShopItem) => {
        if (userXP < item.price) return;

        setPurchasing(true);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API

        setItems(prev => prev.map(i =>
            i.id === item.id ? { ...i, owned: true } : i
        ));

        setPurchasing(false);
        setShowPurchaseModal(null);
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
                            <ShoppingBag className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Boutique XP</h1>
                            <p className="text-[var(--color-text-secondary)]">
                                Personnalise ton expérience
                            </p>
                        </div>
                    </div>

                    <Card className="px-4 py-2 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-amber-500" />
                        <span className="font-bold">{userXP.toLocaleString()} XP</span>
                    </Card>
                </div>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-pink-500">{ownedCount}</div>
                    <div className="text-sm text-[var(--color-text-secondary)]">Objets possédés</div>
                </Card>
                <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-purple-500">
                        {items.filter(i => i.rarity === 'legendary').length}
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">Légendaires</div>
                </Card>
                <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-amber-500">
                        {items.reduce((acc, i) => acc + (i.owned ? i.price : 0), 0).toLocaleString()}
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">XP dépensés</div>
                </Card>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {[
                    { id: 'all', label: 'Tout', icon: '🏪' },
                    { id: 'avatar', label: 'Avatars', icon: '👤' },
                    { id: 'theme', label: 'Thèmes', icon: '🎨' },
                    { id: 'badge', label: 'Badges', icon: '🏅' },
                    { id: 'effect', label: 'Effets', icon: '✨' },
                    { id: 'booster', label: 'Boosters', icon: '⚡' },
                ].map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setCategory(cat.id as Category)}
                        className={cn(
                            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2',
                            category === cat.id
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)]'
                        )}
                    >
                        <span>{cat.icon}</span>
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filteredItems.map((item, index) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <Card
                            className={cn(
                                'p-4 cursor-pointer hover:scale-105 transition-all relative overflow-hidden',
                                rarityGlow[item.rarity],
                                item.owned && 'ring-2 ring-green-400'
                            )}
                            hover
                            onClick={() => !item.owned && setShowPurchaseModal(item)}
                        >
                            {/* Rarity Banner */}
                            {item.rarity === 'legendary' && (
                                <div className="absolute top-0 right-0">
                                    <Crown className="w-5 h-5 text-amber-500" />
                                </div>
                            )}

                            {/* Preview */}
                            <div className={cn(
                                'w-16 h-16 mx-auto mb-3 rounded-xl flex items-center justify-center text-3xl',
                                item.category === 'theme'
                                    ? 'rounded-full'
                                    : 'bg-gray-100 dark:bg-gray-800'
                            )} style={
                                item.category === 'theme'
                                    ? { backgroundColor: item.preview }
                                    : undefined
                            }>
                                {item.category !== 'theme' && item.preview}
                            </div>

                            {/* Info */}
                            <div className="text-center">
                                <h3 className="font-semibold mb-1">{item.name}</h3>
                                <Badge className={rarityColors[item.rarity]}>
                                    {item.rarity}
                                </Badge>
                            </div>

                            {/* Price/Status */}
                            <div className="mt-3 text-center">
                                {item.owned ? (
                                    <div className="flex items-center justify-center gap-1 text-green-600">
                                        <Check className="w-4 h-4" />
                                        <span className="text-sm font-medium">Possédé</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center gap-1">
                                        <Zap className="w-4 h-4 text-amber-500" />
                                        <span className={cn(
                                            'font-bold',
                                            userXP < item.price ? 'text-red-500' : 'text-amber-500'
                                        )}>
                                            {item.price}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {item.equipped && (
                                <div className="absolute top-2 left-2">
                                    <Badge variant="success">Équipé</Badge>
                                </div>
                            )}
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Purchase Modal */}
            <AnimatePresence>
                {showPurchaseModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowPurchaseModal(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm"
                        >
                            <Card className="p-6">
                                <div className="text-center mb-6">
                                    <div className={cn(
                                        'w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-4xl',
                                        showPurchaseModal.category === 'theme'
                                            ? 'rounded-full'
                                            : 'bg-gray-100 dark:bg-gray-800'
                                    )} style={
                                        showPurchaseModal.category === 'theme'
                                            ? { backgroundColor: showPurchaseModal.preview }
                                            : undefined
                                    }>
                                        {showPurchaseModal.category !== 'theme' && showPurchaseModal.preview}
                                    </div>
                                    <h2 className="text-xl font-bold mb-1">{showPurchaseModal.name}</h2>
                                    <p className="text-[var(--color-text-secondary)]">
                                        {showPurchaseModal.description}
                                    </p>
                                    <Badge className={cn('mt-2', rarityColors[showPurchaseModal.rarity])}>
                                        {showPurchaseModal.rarity}
                                    </Badge>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl mb-6">
                                    <span>Prix</span>
                                    <div className="flex items-center gap-1 font-bold">
                                        <Zap className="w-5 h-5 text-amber-500" />
                                        {showPurchaseModal.price} XP
                                    </div>
                                </div>

                                {userXP >= showPurchaseModal.price ? (
                                    <Button
                                        className="w-full"
                                        onClick={() => handlePurchase(showPurchaseModal)}
                                        disabled={purchasing}
                                    >
                                        {purchasing ? (
                                            <>
                                                <motion.div
                                                    animate={{ rotate: 360 }}
                                                    transition={{ repeat: Infinity, duration: 1 }}
                                                >
                                                    <Sparkles className="w-4 h-4 mr-2" />
                                                </motion.div>
                                                Achat en cours...
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingBag className="w-4 h-4 mr-2" />
                                                Acheter
                                            </>
                                        )}
                                    </Button>
                                ) : (
                                    <div className="text-center">
                                        <div className="text-red-500 mb-2">
                                            <Lock className="w-5 h-5 mx-auto mb-1" />
                                            Il te manque {showPurchaseModal.price - userXP} XP
                                        </div>
                                        <Button
                                            variant="secondary"
                                            className="w-full"
                                            onClick={() => setShowPurchaseModal(null)}
                                        >
                                            Continuer à étudier
                                        </Button>
                                    </div>
                                )}
                            </Card>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
