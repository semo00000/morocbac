'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, UserPlus, Search, MessageCircle, X, Check,
    Trophy, Flame, BookOpen, Crown, Clock, Sparkles
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Friend {
    id: string;
    name: string;
    avatar: string;
    level: number;
    xp: number;
    streak: number;
    isOnline: boolean;
    lastSeen?: string;
    status?: 'studying' | 'idle' | 'in_exam';
}

interface FriendRequest {
    id: string;
    from: Friend;
    receivedAt: Date;
}

// Mock data
const MOCK_FRIENDS: Friend[] = [
    { id: '1', name: 'Youssef M.', avatar: '👨‍🎓', level: 12, xp: 2450, streak: 15, isOnline: true, status: 'studying' },
    { id: '2', name: 'Fatima Z.', avatar: '👩‍💼', level: 15, xp: 3200, streak: 23, isOnline: true, status: 'in_exam' },
    { id: '3', name: 'Ahmed B.', avatar: '🧑‍🔬', level: 8, xp: 1800, streak: 7, isOnline: false, lastSeen: 'Il y a 2h' },
    { id: '4', name: 'Sara K.', avatar: '👩‍🏫', level: 20, xp: 5100, streak: 45, isOnline: true, status: 'idle' },
    { id: '5', name: 'Mohamed L.', avatar: '🧔', level: 11, xp: 2100, streak: 12, isOnline: false, lastSeen: 'Il y a 1j' },
];

const MOCK_REQUESTS: FriendRequest[] = [
    { id: 'r1', from: { id: '6', name: 'Karim H.', avatar: '👦', level: 9, xp: 1500, streak: 5, isOnline: true }, receivedAt: new Date() },
    { id: 'r2', from: { id: '7', name: 'Leila A.', avatar: '👧', level: 14, xp: 2800, streak: 18, isOnline: false }, receivedAt: new Date() },
];

const SUGGESTED_USERS: Friend[] = [
    { id: 's1', name: 'Omar C.', avatar: '🧑', level: 10, xp: 2000, streak: 8, isOnline: true },
    { id: 's2', name: 'Nadia F.', avatar: '👩', level: 16, xp: 3500, streak: 28, isOnline: true },
    { id: 's3', name: 'Hamza T.', avatar: '👱', level: 7, xp: 1200, streak: 4, isOnline: false },
];

const statusConfig = {
    studying: { label: 'En train d\'étudier', color: 'text-green-500', bg: 'bg-green-500' },
    in_exam: { label: 'En examen', color: 'text-purple-500', bg: 'bg-purple-500' },
    idle: { label: 'En ligne', color: 'text-blue-500', bg: 'bg-blue-500' },
};

type Tab = 'friends' | 'requests' | 'find';

export default function FriendsPage() {
    const [activeTab, setActiveTab] = useState<Tab>('friends');
    const [friends, setFriends] = useState<Friend[]>(MOCK_FRIENDS);
    const [requests, setRequests] = useState<FriendRequest[]>(MOCK_REQUESTS);
    const [searchQuery, setSearchQuery] = useState('');

    const onlineFriends = friends.filter(f => f.isOnline);

    const acceptRequest = (requestId: string) => {
        const request = requests.find(r => r.id === requestId);
        if (request) {
            setFriends(prev => [...prev, { ...request.from, isOnline: request.from.isOnline }]);
            setRequests(prev => prev.filter(r => r.id !== requestId));
        }
    };

    const rejectRequest = (requestId: string) => {
        setRequests(prev => prev.filter(r => r.id !== requestId));
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Amis</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            {onlineFriends.length} en ligne • {friends.length} amis
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                {[
                    { id: 'friends' as Tab, label: 'Mes amis', icon: Users, count: friends.length },
                    { id: 'requests' as Tab, label: 'Demandes', icon: UserPlus, count: requests.length },
                    { id: 'find' as Tab, label: 'Découvrir', icon: Search },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                            'px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2',
                            activeTab === tab.id
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)]'
                        )}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                        {tab.count !== undefined && tab.count > 0 && (
                            <span className={cn(
                                'px-2 py-0.5 rounded-full text-xs',
                                activeTab === tab.id
                                    ? 'bg-white/20'
                                    : 'bg-[var(--color-primary)] text-white'
                            )}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                    type="text"
                    placeholder={activeTab === 'find' ? 'Rechercher des utilisateurs...' : 'Rechercher un ami...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
            </div>

            {/* Friends List */}
            {activeTab === 'friends' && (
                <div className="space-y-3">
                    {friends
                        .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        .sort((a, b) => (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0))
                        .map((friend, index) => (
                            <motion.div
                                key={friend.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="p-4" hover>
                                    <div className="flex items-center gap-4">
                                        {/* Avatar */}
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl">
                                                {friend.avatar}
                                            </div>
                                            {friend.isOnline && (
                                                <div className={cn(
                                                    'absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white',
                                                    friend.status ? statusConfig[friend.status].bg : 'bg-green-500'
                                                )} />
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold">{friend.name}</h3>
                                                <Badge variant="math">Nv. {friend.level}</Badge>
                                                {friend.streak >= 30 && (
                                                    <Crown className="w-4 h-4 text-amber-500" />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                                                {friend.isOnline && friend.status ? (
                                                    <span className={statusConfig[friend.status].color}>
                                                        {statusConfig[friend.status].label}
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {friend.lastSeen || 'Hors ligne'}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    <Flame className="w-3 h-3 text-orange-500" />
                                                    {friend.streak}j
                                                </span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="sm">
                                                <MessageCircle className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="sm">
                                                <Trophy className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}

                    {friends.length === 0 && (
                        <div className="text-center py-12">
                            <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium mb-2">Pas encore d'amis</h3>
                            <p className="text-[var(--color-text-secondary)] mb-4">
                                Invite tes camarades de classe!
                            </p>
                            <Button onClick={() => setActiveTab('find')}>
                                <Search className="w-4 h-4 mr-2" />
                                Trouver des amis
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Friend Requests */}
            {activeTab === 'requests' && (
                <div className="space-y-3">
                    {requests.map((request, index) => (
                        <motion.div
                            key={request.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card className="p-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl">
                                        {request.from.avatar}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold">{request.from.name}</h3>
                                        <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                                            <Badge variant="math">Nv. {request.from.level}</Badge>
                                            <span className="flex items-center gap-1">
                                                <Flame className="w-3 h-3 text-orange-500" />
                                                {request.from.streak}j
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => acceptRequest(request.id)}
                                        >
                                            <Check className="w-4 h-4 mr-1" />
                                            Accepter
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => rejectRequest(request.id)}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}

                    {requests.length === 0 && (
                        <div className="text-center py-12">
                            <UserPlus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium mb-2">Aucune demande</h3>
                            <p className="text-[var(--color-text-secondary)]">
                                Tu n'as pas de nouvelles demandes d'amis
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Find Friends */}
            {activeTab === 'find' && (
                <div className="space-y-6">
                    <div>
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-amber-500" />
                            Suggestions pour toi
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {SUGGESTED_USERS.map((user, index) => (
                                <motion.div
                                    key={user.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className="p-4" hover>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl">
                                                {user.avatar}
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold">{user.name}</h4>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Badge variant="math">Nv. {user.level}</Badge>
                                                    <span className="text-[var(--color-text-secondary)] flex items-center gap-1">
                                                        <Flame className="w-3 h-3 text-orange-500" />
                                                        {user.streak}j
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button className="w-full" size="sm">
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Ajouter
                                        </Button>
                                    </Card>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                        <div className="text-center">
                            <div className="text-4xl mb-3">🎁</div>
                            <h3 className="font-bold text-lg mb-2">Invite tes amis</h3>
                            <p className="text-[var(--color-text-secondary)] mb-4">
                                Gagne 100 XP pour chaque ami qui rejoint!
                            </p>
                            <Button>
                                Partager mon lien
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}
