'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'accent';
    size?: 'sm' | 'md' | 'lg';
    children: React.ReactNode;
}

export function Button({
    variant = 'primary',
    size = 'md',
    className,
    children,
    ...props
}: ButtonProps) {
    const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 hover:scale-[1.02] active:scale-[0.98]';

    const variants = {
        primary: 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] focus:ring-[var(--color-primary)]',
        secondary: 'bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] hover:bg-gray-50 dark:hover:bg-gray-800',
        ghost: 'text-[var(--color-text-secondary)] hover:bg-gray-100 dark:hover:bg-gray-800',
        accent: 'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-light)] focus:ring-[var(--color-accent)] animate-pulse-glow',
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-5 py-2.5 text-base',
        lg: 'px-8 py-3.5 text-lg',
    };

    return (
        <button
            className={cn(baseStyles, variants[variant], sizes[size], className)}
            {...props}
        >
            {children}
        </button>
    );
}

interface CardProps {
    children?: React.ReactNode;
    className?: string;
    hover?: boolean;
    glass?: boolean;
    onClick?: () => void;
}

export function Card({ children, className, hover = false, glass = false, onClick }: CardProps) {
    return (
        <div
            className={cn(
                'rounded-2xl p-6 bg-[var(--color-surface)] border border-[var(--color-border)]',
                hover && 'card-hover cursor-pointer',
                glass && 'glass',
                className
            )}
            onClick={onClick}
        >
            {children}
        </div>
    );
}

interface ProgressBarProps {
    value: number;
    max?: number;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'light';
}

export function ProgressBar({ value, max = 100, className, size = 'md', variant = 'default' }: ProgressBarProps) {
    const percentage = Math.min((value / max) * 100, 100);
    const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };

    const variants = {
        default: 'progress-bar',
        light: 'bg-white/30 rounded-full overflow-hidden',
    };

    const fillVariants = {
        default: 'progress-bar-fill',
        light: 'h-full bg-white rounded-full',
    };

    return (
        <div className={cn(variants[variant], heights[size], className)}>
            <motion.div
                className={fillVariants[variant]}
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            />
        </div>
    );
}

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'error' | 'math' | 'physics' | 'chemistry' | 'svt';
    className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
    const variants = {
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
        success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
        warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
        error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
        math: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100',
        physics: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
        chemistry: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
        svt: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100',
    };

    return (
        <span className={cn(
            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
            variants[variant],
            className
        )}>
            {children}
        </span>
    );
}

interface SubjectCardProps {
    subject: {
        id: string;
        name: string;
        icon: string;
        gradient: string;
    };
    progress?: number;
    onClick?: () => void;
}

export function SubjectCard({ subject, progress = 0, onClick }: SubjectCardProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={cn(
                'relative overflow-hidden rounded-2xl p-6 cursor-pointer',
                'bg-gradient-to-br', subject.gradient,
                'text-white shadow-lg'
            )}
        >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10">
                <span className="text-4xl mb-3 block">{subject.icon}</span>
                <h3 className="text-xl font-bold mb-2">{subject.name}</h3>
                <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-white rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        />
                    </div>
                    <span className="text-sm font-medium">{progress}%</span>
                </div>
            </div>
        </motion.div>
    );
}
