'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Plus, Lock, Unlock, MessageSquare, Crown,
    Volume2, VolumeX, Clock, BookOpen, Zap, X, Copy, Check
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';

interface StudyRoom {
    id: string;
    name: string;
    host: { name: string; avatar: string };
    subject: string;
    participants: number;
    maxParticipants: number;
    isPrivate: boolean;
    isLive: boolean;
    focusTime: number; // minutes
    xpBonus: number;
}

interface Participant {
    id: string;
    name: string;
    avatar: string;
    status: 'studying' | 'break' | 'idle';
    focusTime: number;
}

// Mock data
const MOCK_ROOMS: StudyRoom[] = [
    { id: '1', name: 'Maths BAC 2025', host: { name: 'Sara K.', avatar: '👩‍🏫' }, subject: 'math', participants: 12, maxParticipants: 20, isPrivate: false, isLive: true, focusTime: 45, xpBonus: 25 },
    { id: '2', name: 'Physique - Révisions', host: { name: 'Youssef M.', avatar: '👨‍🎓' }, subject: 'physics', participants: 8, maxParticipants: 15, isPrivate: false, isLive: true, focusTime: 30, xpBonus: 20 },
    { id: '3', name: 'Chimie Orga', host: { name: 'Fatima Z.', avatar: '👩‍💼' }, subject: 'chemistry', participants: 5, maxParticipants: 10, isPrivate: true, isLive: true, focusTime: 60, xpBonus: 30 },
    { id: '4', name: 'SVT - Génétique', host: { name: 'Ahmed B.', avatar: '🧑‍🔬' }, subject: 'svt', participants: 3, maxParticipants: 8, isPrivate: false, isLive: false, focusTime: 25, xpBonus: 15 },
];

const MOCK_PARTICIPANTS: Participant[] = [
    { id: '1', name: 'Sara K.', avatar: '👩‍🏫', status: 'studying', focusTime: 45 },
    { id: '2', name: 'Youssef M.', avatar: '👨‍🎓', status: 'studying', focusTime: 38 },
    { id: '3', name: 'Fatima Z.', avatar: '👩‍💼', status: 'break', focusTime: 42 },
    { id: '4', name: 'Ahmed B.', avatar: '🧑‍🔬', status: 'studying', focusTime: 35 },
    { id: '5', name: 'Mohamed L.', avatar: '🧔', status: 'idle', focusTime: 20 },
];

const subjectColors: Record<string, string> = {
    math: 'from-purple-500 to-indigo-500',
    physics: 'from-blue-500 to-cyan-500',
    chemistry: 'from-green-500 to-emerald-500',
    svt: 'from-amber-500 to-orange-500',
};

const subjectIcons: Record<string, string> = {
    math: '📐',
    physics: '⚛️',
    chemistry: '⚗️',
    svt: '🧬',
};

type ViewMode = 'browse' | 'room' | 'create';

export default function StudyRoomsPage() {
    const [viewMode, setViewMode] = useState<ViewMode>('browse');
    const [selectedRoom, setSelectedRoom] = useState<StudyRoom | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [copied, setCopied] = useState(false);

    const joinRoom = (room: StudyRoom) => {
        setSelectedRoom(room);
        setViewMode('room');
    };

    const leaveRoom = () => {
        setSelectedRoom(null);
        setViewMode('browse');
    };

    const copyInvite = () => {
        navigator.clipboard.writeText(`https://morocbac.ma/rooms/${selectedRoom?.id}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Browse Rooms View
    if (viewMode === 'browse') {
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
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                                <Users className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Salles d'étude</h1>
                                <p className="text-[var(--color-text-secondary)]">
                                    Étudiez ensemble, progressez ensemble
                                </p>
                            </div>
                        </div>
                        <Button onClick={() => setShowCreateModal(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Créer une salle
                        </Button>
                    </div>
                </motion.div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-indigo-500">
                            {MOCK_ROOMS.filter(r => r.isLive).length}
                        </div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Salles actives</div>
                    </Card>
                    <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-500">
                            {MOCK_ROOMS.reduce((acc, r) => acc + r.participants, 0)}
                        </div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Étudiants</div>
                    </Card>
                    <Card className="p-4 text-center">
                        <div className="text-2xl font-bold text-amber-500">+25%</div>
                        <div className="text-sm text-[var(--color-text-secondary)]">Bonus XP</div>
                    </Card>
                </div>

                {/* Live Rooms */}
                <div className="mb-8">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                        Salles en direct
                    </h2>
                    <div className="grid gap-4">
                        {MOCK_ROOMS.filter(r => r.isLive).map((room, index) => (
                            <motion.div
                                key={room.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card
                                    className="p-4 cursor-pointer hover:shadow-lg transition-all"
                                    hover
                                    onClick={() => joinRoom(room)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            'w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br',
                                            subjectColors[room.subject]
                                        )}>
                                            {subjectIcons[room.subject]}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold">{room.name}</h3>
                                                {room.isPrivate && <Lock className="w-4 h-4 text-gray-400" />}
                                                <Badge variant="success" className="ml-auto">
                                                    +{room.xpBonus}% XP
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-[var(--color-text-secondary)]">
                                                <span className="flex items-center gap-1">
                                                    <span>{room.host.avatar}</span>
                                                    {room.host.name}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Users className="w-4 h-4" />
                                                    {room.participants}/{room.maxParticipants}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-4 h-4" />
                                                    {room.focusTime}min
                                                </span>
                                            </div>
                                        </div>
                                        <Button size="sm">Rejoindre</Button>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Scheduled Rooms */}
                <div>
                    <h2 className="text-lg font-bold mb-4">Programmées</h2>
                    <div className="grid gap-4">
                        {MOCK_ROOMS.filter(r => !r.isLive).map((room) => (
                            <Card key={room.id} className="p-4 opacity-60">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        'w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-gradient-to-br opacity-50',
                                        subjectColors[room.subject]
                                    )}>
                                        {subjectIcons[room.subject]}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold">{room.name}</h3>
                                        <p className="text-sm text-[var(--color-text-secondary)]">
                                            Commence dans 2h
                                        </p>
                                    </div>
                                    <Button variant="secondary" size="sm">Rappel</Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Create Room Modal */}
                <AnimatePresence>
                    {showCreateModal && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                            onClick={() => setShowCreateModal(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full max-w-md"
                            >
                                <Card className="p-6">
                                    <h2 className="text-xl font-bold mb-6">Créer une salle</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Nom de la salle</label>
                                            <input
                                                type="text"
                                                placeholder="Ex: Révisions maths BAC"
                                                className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-2">Matière</label>
                                            <select className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                                                <option value="math">Mathématiques</option>
                                                <option value="physics">Physique</option>
                                                <option value="chemistry">Chimie</option>
                                                <option value="svt">SVT</option>
                                            </select>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Salle privée</span>
                                            <button className="w-12 h-6 rounded-full bg-gray-200 dark:bg-gray-700 relative">
                                                <div className="w-5 h-5 rounded-full bg-white absolute left-0.5 top-0.5 shadow" />
                                            </button>
                                        </div>
                                        <Button className="w-full">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Créer la salle
                                        </Button>
                                    </div>
                                </Card>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    // Room View
    return (
        <div className="h-screen flex flex-col">
            {/* Room Header */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-4">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="text-3xl">{subjectIcons[selectedRoom?.subject || 'math']}</div>
                        <div>
                            <h1 className="text-xl font-bold">{selectedRoom?.name}</h1>
                            <div className="flex items-center gap-3 text-sm text-white/80">
                                <span className="flex items-center gap-1">
                                    <Crown className="w-4 h-4" />
                                    {selectedRoom?.host.name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Users className="w-4 h-4" />
                                    {selectedRoom?.participants} étudiants
                                </span>
                                <Badge className="bg-white/20 text-white">+{selectedRoom?.xpBonus}% XP</Badge>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={copyInvite}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                        >
                            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={() => setIsMuted(!isMuted)}
                            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                        >
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <Button variant="secondary" onClick={leaveRoom} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                            <X className="w-4 h-4 mr-2" />
                            Quitter
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden">
                {/* Focus Area */}
                <div className="flex-1 p-6 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
                    <div className="text-center mb-8">
                        <div className="text-6xl mb-4">🎯</div>
                        <h2 className="text-2xl font-bold mb-2">Session de concentration</h2>
                        <p className="text-[var(--color-text-secondary)]">
                            Focus avec ton groupe pendant 25 minutes
                        </p>
                    </div>

                    {/* Timer */}
                    <div className="w-48 h-48 rounded-full border-8 border-indigo-200 dark:border-indigo-900 flex items-center justify-center mb-8">
                        <div>
                            <div className="text-5xl font-bold text-indigo-600">24:32</div>
                            <div className="text-center text-sm text-[var(--color-text-secondary)]">restantes</div>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex items-center gap-8">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-green-500">45</div>
                            <div className="text-sm text-[var(--color-text-secondary)]">min étudiées</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-amber-500">+75</div>
                            <div className="text-sm text-[var(--color-text-secondary)]">XP gagnés</div>
                        </div>
                    </div>
                </div>

                {/* Participants Sidebar */}
                <div className="w-80 border-l border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col">
                    <div className="p-4 border-b border-[var(--color-border)]">
                        <h3 className="font-bold flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            Participants ({MOCK_PARTICIPANTS.length})
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {MOCK_PARTICIPANTS.map((participant) => (
                            <div
                                key={participant.id}
                                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800"
                            >
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xl">
                                        {participant.avatar}
                                    </div>
                                    <div className={cn(
                                        'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white',
                                        participant.status === 'studying' ? 'bg-green-500' :
                                            participant.status === 'break' ? 'bg-yellow-500' : 'bg-gray-400'
                                    )} />
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium text-sm">{participant.name}</div>
                                    <div className="text-xs text-[var(--color-text-secondary)]">
                                        {participant.status === 'studying' ? 'En focus' :
                                            participant.status === 'break' ? 'Pause' : 'Inactif'}
                                    </div>
                                </div>
                                <div className="text-sm text-[var(--color-text-secondary)]">
                                    {participant.focusTime}min
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Chat Input */}
                    <div className="p-4 border-t border-[var(--color-border)]">
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Envoyer un message..."
                                className="flex-1 px-4 py-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
                            />
                            <Button size="sm">
                                <MessageSquare className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
