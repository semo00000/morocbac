'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play, Pause, RotateCcw, Coffee, Timer, Volume2, VolumeX,
    Zap, Target, ChevronDown, Settings, Music
} from 'lucide-react';
import { Card, Badge, Button } from '@/components/ui';
import { cn } from '@/lib/utils';

type TimerMode = 'focus' | 'short_break' | 'long_break';
type TimerPreset = '25/5' | '50/10' | 'custom';

interface TimerConfig {
    focus: number;
    shortBreak: number;
    longBreak: number;
    longBreakInterval: number;
}

const PRESETS: Record<TimerPreset, TimerConfig> = {
    '25/5': { focus: 25, shortBreak: 5, longBreak: 15, longBreakInterval: 4 },
    '50/10': { focus: 50, shortBreak: 10, longBreak: 30, longBreakInterval: 4 },
    'custom': { focus: 45, shortBreak: 10, longBreak: 20, longBreakInterval: 4 },
};

const AMBIENT_SOUNDS = [
    { id: 'rain', name: 'Pluie', emoji: '🌧️' },
    { id: 'cafe', name: 'Café', emoji: '☕' },
    { id: 'forest', name: 'Forêt', emoji: '🌲' },
    { id: 'waves', name: 'Vagues', emoji: '🌊' },
    { id: 'fire', name: 'Feu', emoji: '🔥' },
    { id: 'none', name: 'Silence', emoji: '🔇' },
];

export default function PomodoroPage() {
    const [preset, setPreset] = useState<TimerPreset>('25/5');
    const [config] = useState<TimerConfig>(PRESETS['25/5']);
    const [mode, setMode] = useState<TimerMode>('focus');
    const [timeLeft, setTimeLeft] = useState(config.focus * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [sessions, setSessions] = useState(0);
    const [totalFocusTime, setTotalFocusTime] = useState(0);
    const [sound, setSound] = useState('rain');
    const [showSounds, setShowSounds] = useState(false);
    const [xpEarned, setXpEarned] = useState(0);

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const modeConfig = {
        focus: {
            label: 'Focus',
            color: 'from-purple-500 to-pink-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        short_break: {
            label: 'Pause courte',
            color: 'from-green-400 to-emerald-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        },
        long_break: {
            label: 'Pause longue',
            color: 'from-blue-400 to-cyan-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
    };

    useEffect(() => {
        const newConfig = PRESETS[preset];
        setTimeLeft(newConfig.focus * 60);
        setMode('focus');
        setIsRunning(false);
    }, [preset]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        // Timer completed
                        handleTimerComplete();
                        return 0;
                    }
                    if (mode === 'focus') {
                        setTotalFocusTime(t => t + 1);
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, mode]);

    const handleTimerComplete = useCallback(() => {
        setIsRunning(false);

        if (mode === 'focus') {
            const newSessions = sessions + 1;
            setSessions(newSessions);

            // Award XP
            const xp = Math.round(PRESETS[preset].focus * 2);
            setXpEarned(prev => prev + xp);

            // Vibrate if supported
            if ('vibrate' in navigator) {
                navigator.vibrate([200, 100, 200]);
            }

            // Switch to break
            if (newSessions % config.longBreakInterval === 0) {
                setMode('long_break');
                setTimeLeft(config.longBreak * 60);
            } else {
                setMode('short_break');
                setTimeLeft(config.shortBreak * 60);
            }
        } else {
            // Break is over, back to focus
            setMode('focus');
            setTimeLeft(config.focus * 60);
        }
    }, [mode, sessions, config, preset]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const progress = () => {
        const total = mode === 'focus'
            ? config.focus * 60
            : mode === 'short_break'
                ? config.shortBreak * 60
                : config.longBreak * 60;
        return ((total - timeLeft) / total) * 100;
    };

    const reset = () => {
        setIsRunning(false);
        setTimeLeft(config.focus * 60);
        setMode('focus');
    };

    const circumference = 2 * Math.PI * 120;
    const offset = circumference - (progress() / 100) * circumference;

    return (
        <div className="max-w-lg mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <div className="inline-flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                        <Timer className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-left">
                        <h1 className="text-2xl font-bold">Pomodoro</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Reste concentré, gagne du XP
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Preset Selector */}
            <div className="flex gap-2 justify-center mb-8">
                {(['25/5', '50/10', 'custom'] as TimerPreset[]).map((p) => (
                    <button
                        key={p}
                        onClick={() => setPreset(p)}
                        className={cn(
                            'px-4 py-2 rounded-full text-sm font-medium transition-all',
                            preset === p
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-[var(--color-text-secondary)]'
                        )}
                    >
                        {p === 'custom' ? '⚙️ Perso' : p}
                    </button>
                ))}
            </div>

            {/* Timer Circle */}
            <motion.div
                layout
                className={cn(
                    'relative mx-auto mb-8 w-72 h-72 rounded-full flex items-center justify-center',
                    modeConfig[mode].bgColor
                )}
            >
                {/* SVG Progress Ring */}
                <svg className="absolute inset-0 transform -rotate-90" width="288" height="288">
                    <circle
                        cx="144"
                        cy="144"
                        r="120"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-gray-200 dark:text-gray-700"
                    />
                    <motion.circle
                        cx="144"
                        cy="144"
                        r="120"
                        fill="none"
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 0.5 }}
                    />
                    <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#ec4899" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Timer Display */}
                <div className="text-center z-10">
                    <div className="text-6xl font-mono font-bold mb-2">
                        {formatTime(timeLeft)}
                    </div>
                    <Badge className={cn(
                        'text-white',
                        mode === 'focus' ? 'bg-purple-500' :
                            mode === 'short_break' ? 'bg-green-500' : 'bg-blue-500'
                    )}>
                        {modeConfig[mode].label}
                    </Badge>
                </div>
            </motion.div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mb-8">
                <Button
                    variant="ghost"
                    size="lg"
                    onClick={reset}
                    className="w-14 h-14 rounded-full"
                >
                    <RotateCcw className="w-6 h-6" />
                </Button>

                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsRunning(!isRunning)}
                    className={cn(
                        'w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg',
                        'bg-gradient-to-br',
                        modeConfig[mode].color
                    )}
                >
                    {isRunning ? (
                        <Pause className="w-10 h-10" />
                    ) : (
                        <Play className="w-10 h-10 ml-1" />
                    )}
                </motion.button>

                <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => setShowSounds(!showSounds)}
                    className="w-14 h-14 rounded-full"
                >
                    <Music className="w-6 h-6" />
                </Button>
            </div>

            {/* Ambient Sounds */}
            <AnimatePresence>
                {showSounds && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-8 overflow-hidden"
                    >
                        <Card className="p-4">
                            <div className="text-sm font-medium mb-3 text-[var(--color-text-secondary)]">
                                Sons ambiants
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {AMBIENT_SOUNDS.map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => setSound(s.id)}
                                        className={cn(
                                            'p-3 rounded-xl text-center transition-all',
                                            sound === s.id
                                                ? 'bg-purple-100 dark:bg-purple-900/30 ring-2 ring-purple-500'
                                                : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200'
                                        )}
                                    >
                                        <div className="text-2xl mb-1">{s.emoji}</div>
                                        <div className="text-xs">{s.name}</div>
                                    </button>
                                ))}
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-2xl font-bold text-purple-500">
                        <Target className="w-5 h-5" />
                        {sessions}
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">Sessions</div>
                </Card>
                <Card className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-2xl font-bold text-blue-500">
                        <Timer className="w-5 h-5" />
                        {Math.floor(totalFocusTime / 60)}m
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">Focus</div>
                </Card>
                <Card className="p-4 text-center">
                    <div className="flex items-center justify-center gap-1 text-2xl font-bold text-amber-500">
                        <Zap className="w-5 h-5" />
                        {xpEarned}
                    </div>
                    <div className="text-sm text-[var(--color-text-secondary)]">XP gagné</div>
                </Card>
            </div>

            {/* Tips */}
            <Card className="mt-6 p-4">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-xl shrink-0">
                        💡
                    </div>
                    <div>
                        <div className="font-medium mb-1">Astuce du jour</div>
                        <p className="text-sm text-[var(--color-text-secondary)]">
                            Éloigne ton téléphone pendant les sessions de focus.
                            Tu seras surpris de voir à quel point tu es plus productif!
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}
