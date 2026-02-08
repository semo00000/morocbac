'use client';

import { motion } from 'framer-motion';
import { Globe, Check } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const languages = [
    { code: 'fr' as const, name: 'Français', flag: '🇫🇷', dir: 'ltr' },
    { code: 'ar' as const, name: 'العربية', flag: '🇲🇦', dir: 'rtl' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
    const { language, setLanguage } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const currentLang = languages.find(l => l.code === language) || languages[0];

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={cn('relative', className)} ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
                <Globe className="w-4 h-4 text-[var(--color-text-secondary)]" />
                <span className="text-lg">{currentLang.flag}</span>
                <span className="text-sm font-medium hidden sm:inline">{currentLang.name}</span>
            </button>

            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full mt-2 right-0 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-lg overflow-hidden z-50 min-w-[160px]"
                >
                    {languages.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => {
                                setLanguage(lang.code);
                                setIsOpen(false);
                            }}
                            className={cn(
                                'w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                                language === lang.code && 'bg-purple-50 dark:bg-purple-900/20'
                            )}
                        >
                            <span className="text-xl">{lang.flag}</span>
                            <span className="font-medium flex-1 text-left">{lang.name}</span>
                            {language === lang.code && (
                                <Check className="w-4 h-4 text-[var(--color-primary)]" />
                            )}
                        </button>
                    ))}
                </motion.div>
            )}
        </div>
    );
}
