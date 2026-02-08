'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Settings, User, Bell, Moon, Sun, Globe, Lock,
    CreditCard, LogOut, ChevronRight, Shield, Smartphone,
    Mail, Volume2, Eye, Download, Trash2
} from 'lucide-react';
import { Card, Badge, Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

interface SettingSection {
    id: string;
    label: string;
    icon: any;
}

const SECTIONS: SettingSection[] = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Apparence', icon: Moon },
    { id: 'language', label: 'Langue', icon: Globe },
    { id: 'privacy', label: 'Confidentialité', icon: Lock },
    { id: 'subscription', label: 'Abonnement', icon: CreditCard },
];

export default function SettingsPage() {
    const [activeSection, setActiveSection] = useState('profile');
    const { preferences, toggleDarkMode, setLanguage, user } = useUserStore();
    const [notifications, setNotifications] = useState({
        push: true,
        email: true,
        streak: true,
        challenges: true,
        friends: false,
    });

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center">
                        <Settings className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Paramètres</h1>
                        <p className="text-[var(--color-text-secondary)]">
                            Gérez vos préférences
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6">
                {/* Section Navigation */}
                <div className="md:col-span-1">
                    <Card className="p-2">
                        {SECTIONS.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors',
                                    activeSection === section.id
                                        ? 'bg-[var(--color-primary)] text-white'
                                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                                )}
                            >
                                <section.icon className="w-5 h-5" />
                                <span className="font-medium">{section.label}</span>
                            </button>
                        ))}
                    </Card>
                </div>

                {/* Section Content */}
                <div className="md:col-span-3 space-y-6">
                    {/* Profile Section */}
                    {activeSection === 'profile' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6">
                                <h2 className="font-bold mb-6">Informations personnelles</h2>
                                <div className="flex items-center gap-6 mb-6">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-4xl">
                                        🎓
                                    </div>
                                    <div>
                                        <Button variant="secondary" size="sm">
                                            Changer l'avatar
                                        </Button>
                                        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                                            JPG, PNG. Max 2MB
                                        </p>
                                    </div>
                                </div>
                                <div className="grid gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Nom complet</label>
                                        <input
                                            type="text"
                                            defaultValue={user?.name || 'Étudiant'}
                                            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Email</label>
                                        <input
                                            type="email"
                                            defaultValue={user?.email || 'etudiant@example.com'}
                                            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Niveau BAC</label>
                                        <select className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                                            <option>2ème Bac Sciences Mathématiques A</option>
                                            <option>2ème Bac Sciences Mathématiques B</option>
                                            <option>2ème Bac Sciences Physiques</option>
                                            <option>2ème Bac SVT</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end">
                                    <Button>Sauvegarder</Button>
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {/* Notifications Section */}
                    {activeSection === 'notifications' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6">
                                <h2 className="font-bold mb-6">Notifications</h2>
                                <div className="space-y-4">
                                    {[
                                        { key: 'push', label: 'Notifications push', desc: 'Recevez des alertes sur votre appareil', icon: Smartphone },
                                        { key: 'email', label: 'Notifications email', desc: 'Recevez des résumés par email', icon: Mail },
                                        { key: 'streak', label: 'Rappel de série', desc: 'Ne perdez pas votre streak', icon: Bell },
                                        { key: 'challenges', label: 'Défis quotidiens', desc: 'Nouveaux défis disponibles', icon: Bell },
                                        { key: 'friends', label: 'Activité amis', desc: 'Quand vos amis étudient', icon: User },
                                    ].map((item) => (
                                        <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                                            <div className="flex items-center gap-4">
                                                <item.icon className="w-5 h-5 text-gray-500" />
                                                <div>
                                                    <div className="font-medium">{item.label}</div>
                                                    <div className="text-sm text-[var(--color-text-secondary)]">{item.desc}</div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                                                className={cn(
                                                    'w-12 h-6 rounded-full relative transition-colors',
                                                    notifications[item.key as keyof typeof notifications]
                                                        ? 'bg-green-500'
                                                        : 'bg-gray-300 dark:bg-gray-600'
                                                )}
                                            >
                                                <div className={cn(
                                                    'w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all shadow',
                                                    notifications[item.key as keyof typeof notifications] ? 'right-0.5' : 'left-0.5'
                                                )} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {/* Appearance Section */}
                    {activeSection === 'appearance' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6">
                                <h2 className="font-bold mb-6">Apparence</h2>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium mb-4">Thème</label>
                                        <div className="grid grid-cols-3 gap-4">
                                            {[
                                                { id: 'light', label: 'Clair', icon: Sun },
                                                { id: 'dark', label: 'Sombre', icon: Moon },
                                                { id: 'system', label: 'Système', icon: Smartphone },
                                            ].map((theme) => (
                                                <button
                                                    key={theme.id}
                                                    onClick={() => theme.id !== 'system' && toggleDarkMode()}
                                                    className={cn(
                                                        'p-4 rounded-xl border-2 text-center transition-all',
                                                        (theme.id === 'dark' && preferences.darkMode) || (theme.id === 'light' && !preferences.darkMode)
                                                            ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                                            : 'border-[var(--color-border)] hover:border-gray-400'
                                                    )}
                                                >
                                                    <theme.icon className="w-8 h-8 mx-auto mb-2" />
                                                    <span className="font-medium">{theme.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-4">Couleur d'accent</label>
                                        <div className="flex gap-3">
                                            {['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'].map((color) => (
                                                <button
                                                    key={color}
                                                    className="w-10 h-10 rounded-full ring-2 ring-offset-2 ring-transparent hover:ring-gray-300 transition-all"
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {/* Language Section */}
                    {activeSection === 'language' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6">
                                <h2 className="font-bold mb-6">Langue</h2>
                                <div className="space-y-3">
                                    {[
                                        { code: 'fr', name: 'Français', flag: '🇫🇷' },
                                        { code: 'ar', name: 'العربية', flag: '🇲🇦' },
                                    ].map((lang) => (
                                        <button
                                            key={lang.code}
                                            onClick={() => setLanguage(lang.code as 'fr' | 'ar')}
                                            className={cn(
                                                'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all',
                                                preferences.language === lang.code
                                                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                                                    : 'border-[var(--color-border)] hover:border-gray-400'
                                            )}
                                        >
                                            <span className="text-2xl">{lang.flag}</span>
                                            <span className="font-medium">{lang.name}</span>
                                            {preferences.language === lang.code && (
                                                <Badge variant="success" className="ml-auto">Actif</Badge>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {/* Privacy Section */}
                    {activeSection === 'privacy' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6">
                                <h2 className="font-bold mb-6">Confidentialité</h2>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                                        <div className="flex items-center gap-4">
                                            <Eye className="w-5 h-5 text-gray-500" />
                                            <div>
                                                <div className="font-medium">Profil public</div>
                                                <div className="text-sm text-[var(--color-text-secondary)]">Visible dans le classement</div>
                                            </div>
                                        </div>
                                        <button className="w-12 h-6 rounded-full bg-green-500 relative">
                                            <div className="w-5 h-5 rounded-full bg-white absolute top-0.5 right-0.5 shadow" />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                                        <div className="flex items-center gap-4">
                                            <Shield className="w-5 h-5 text-gray-500" />
                                            <div>
                                                <div className="font-medium">Authentification 2FA</div>
                                                <div className="text-sm text-[var(--color-text-secondary)]">Sécurité renforcée</div>
                                            </div>
                                        </div>
                                        <Button variant="secondary" size="sm">Activer</Button>
                                    </div>
                                </div>
                            </Card>

                            <Card className="p-6 border-red-200 dark:border-red-900">
                                <h2 className="font-bold mb-4 text-red-600">Zone dangereuse</h2>
                                <div className="space-y-4">
                                    <button className="w-full flex items-center gap-4 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 transition-colors">
                                        <Download className="w-5 h-5" />
                                        <span className="font-medium">Télécharger mes données</span>
                                    </button>
                                    <button className="w-full flex items-center gap-4 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 transition-colors">
                                        <Trash2 className="w-5 h-5" />
                                        <span className="font-medium">Supprimer mon compte</span>
                                    </button>
                                </div>
                            </Card>
                        </motion.div>
                    )}

                    {/* Subscription Section */}
                    {activeSection === 'subscription' && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="space-y-6"
                        >
                            <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="text-4xl">👑</div>
                                    <div>
                                        <h2 className="font-bold text-xl">Plan Gratuit</h2>
                                        <p className="text-[var(--color-text-secondary)]">Fonctionnalités de base</p>
                                    </div>
                                </div>
                                <Button className="w-full">
                                    Passer à Premium - 49 DH/mois
                                </Button>
                            </Card>

                            <Card className="p-6">
                                <h3 className="font-bold mb-4">Avantages Premium</h3>
                                <ul className="space-y-3">
                                    {[
                                        'Accès à tous les examens corrigés',
                                        'IA Tutor illimité',
                                        'Pas de publicités',
                                        'Statistiques avancées',
                                        'Support prioritaire',
                                    ].map((benefit, i) => (
                                        <li key={i} className="flex items-center gap-3">
                                            <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                                                <span className="text-green-600 text-xs">✓</span>
                                            </div>
                                            <span>{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
