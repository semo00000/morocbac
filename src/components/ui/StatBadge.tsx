'use client';

import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatBadgeProps {
    icon: LucideIcon;
    value: string | number;
    variant?: 'orange' | 'purple' | 'blue' | 'green';
    className?: string;
}

const variantStyles = {
    orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
};

export function StatBadge({
    icon: Icon,
    value,
    variant = 'purple',
    className
}: StatBadgeProps) {
    return (
        <div className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full',
            variantStyles[variant],
            className
        )}>
            <Icon className="w-4 h-4" />
            <span className="font-semibold">
                {value}
            </span>
        </div>
    );
}
