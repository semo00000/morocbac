'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, BookOpen, Target, User, Flame, Zap, Library } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/store';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { StatBadge } from '@/components/ui/StatBadge';

const navItems = [
    { href: '/', icon: Home, label: 'Accueil' },
    { href: '/subjects', icon: BookOpen, label: 'Matières' },
    { href: '/library', icon: Library, label: 'Contenu' },
    { href: '/practice', icon: Target, label: 'Pratique' },
    { href: '/profile', icon: User, label: 'Profil' },
];

export function Header() {
    const { progress, preferences, toggleDarkMode } = useUserStore();

    return (
        <header className="sticky top-0 z-[var(--z-header)] glass border-b border-[var(--color-border)]">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2">
                    <span className="text-2xl">📚</span>
                    <span className="text-xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
                        MorocBac
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    {/* Streak indicator */}
                    <StatBadge
                        icon={Flame}
                        value={progress.streak}
                        variant="orange"
                        className="streak-fire"
                    />

                    {/* XP indicator */}
                    <StatBadge
                        icon={Zap}
                        value={`${progress.xp} XP`}
                        variant="purple"
                    />

                    {/* Dark mode toggle */}
                    <ThemeToggle
                        darkMode={preferences.darkMode}
                        onToggle={toggleDarkMode}
                    />
                </div>
            </div>
        </header>
    );
}

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-[var(--z-bottom-nav)] glass border-t border-[var(--color-border)] md:hidden">
            <div className="flex items-center justify-around h-16">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="relative flex flex-col items-center gap-1 px-4 py-2"
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="nav-indicator"
                                    className="absolute -top-1 w-12 h-1 bg-[var(--color-accent)] rounded-full"
                                    transition={{ type: 'spring', bounce: 0.2 }}
                                />
                            )}
                            <Icon className={cn(
                                'w-5 h-5 transition-colors',
                                isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'
                            )} />
                            <span className={cn(
                                'text-xs font-medium transition-colors',
                                isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'
                            )}>
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="hidden md:flex fixed left-0 top-16 bottom-0 w-64 flex-col gap-2 p-4 border-r border-[var(--color-border)] bg-[var(--color-surface)] z-[var(--z-sidebar)]">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                            isActive
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-[var(--color-text)]'
                        )}
                    >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                    </Link>
                );
            })}
        </aside>
    );
}
