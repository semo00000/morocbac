'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User, Eye, EyeOff, Loader2, Sparkles, KeyRound } from 'lucide-react';
import { Card, Button } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

type AuthMode = 'login' | 'signup' | 'magic';

export default function LoginPage() {
    const router = useRouter();
    const { signInWithEmail, signUpWithEmail, signInWithMagicLink } = useAuth();

    const [mode, setMode] = useState<AuthMode>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [magicLinkSent, setMagicLinkSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            if (mode === 'magic') {
                const { error } = await signInWithMagicLink(email);
                if (error) throw error;
                setMagicLinkSent(true);
            } else if (mode === 'login') {
                const { error } = await signInWithEmail(email, password);
                if (error) throw error;
                router.push('/');
            } else {
                if (!name.trim()) {
                    throw new Error('Le nom est requis');
                }
                const { error } = await signUpWithEmail(email, password, name);
                if (error) throw error;
                router.push('/');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Une erreur est survenue');
        } finally {
            setLoading(false);
        }
    };

    if (magicLinkSent) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md text-center"
                >
                    <Card className="p-8">
                        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                            <Mail className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Vérifie ton email!</h2>
                        <p className="text-[var(--color-text-secondary)] mb-6">
                            On a envoyé un lien magique à<br />
                            <strong className="text-[var(--color-text)]">{email}</strong>
                        </p>
                        <p className="text-sm text-[var(--color-text-secondary)]">
                            Clique sur le lien dans l&apos;email pour te connecter instantanément.
                            Pas besoin de mot de passe!
                        </p>
                        <Button
                            variant="secondary"
                            className="mt-6"
                            onClick={() => {
                                setMagicLinkSent(false);
                                setMode('login');
                            }}
                        >
                            Retour à la connexion
                        </Button>
                    </Card>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold">
                        <span className="text-3xl">📚</span>
                        <span className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
                            MorocBac
                        </span>
                    </Link>
                    <p className="mt-2 text-[var(--color-text-secondary)]">
                        {mode === 'login' && 'Connecte-toi pour continuer'}
                        {mode === 'signup' && 'Crée ton compte gratuitement'}
                        {mode === 'magic' && 'Connexion sans mot de passe'}
                    </p>
                </div>

                <Card className="p-8">
                    {/* Mode Toggle */}
                    <div className="flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 mb-6">
                        <button
                            onClick={() => setMode('login')}
                            className={cn(
                                'flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1',
                                mode === 'login' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-[var(--color-text-secondary)]'
                            )}
                        >
                            <KeyRound className="w-4 h-4" />
                            Connexion
                        </button>
                        <button
                            onClick={() => setMode('magic')}
                            className={cn(
                                'flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1',
                                mode === 'magic' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-[var(--color-text-secondary)]'
                            )}
                        >
                            <Sparkles className="w-4 h-4" />
                            Lien Magique
                        </button>
                        <button
                            onClick={() => setMode('signup')}
                            className={cn(
                                'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
                                mode === 'signup' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-[var(--color-text-secondary)]'
                            )}
                        >
                            Inscription
                        </button>
                    </div>

                    {/* Magic Link Info */}
                    {mode === 'magic' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mb-4 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg text-sm"
                        >
                            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                                <Sparkles className="w-4 h-4" />
                                <strong>Pas besoin de mot de passe!</strong>
                            </div>
                            <p className="mt-1 text-purple-600 dark:text-purple-400">
                                On t&apos;envoie un lien par email. Tu cliques dessus et tu es connecté!
                            </p>
                        </motion.div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === 'signup' && (
                            <div>
                                <label className="block text-sm font-medium mb-1">Nom complet</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Ahmed Benali"
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium mb-1">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="ton.email@example.com"
                                    required
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none transition-all"
                                />
                            </div>
                        </div>

                        {mode !== 'magic' && (
                            <div>
                                <label className="block text-sm font-medium mb-1">Mot de passe</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                        className="w-full pl-10 pr-12 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent outline-none transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                        )}

                        {mode === 'login' && (
                            <div className="text-right">
                                <button
                                    type="button"
                                    onClick={() => setMode('magic')}
                                    className="text-sm text-[var(--color-primary)] hover:underline"
                                >
                                    Mot de passe oublié? Utilise le lien magique
                                </button>
                            </div>
                        )}

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Chargement...
                                </>
                            ) : mode === 'magic' ? (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Envoyer le lien magique
                                </>
                            ) : mode === 'login' ? (
                                'Se connecter'
                            ) : (
                                "S'inscrire"
                            )}
                        </Button>
                    </form>
                </Card>

                {/* Footer */}
                <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
                    En continuant, tu acceptes nos{' '}
                    <Link href="/terms" className="text-[var(--color-primary)] hover:underline">
                        Conditions
                    </Link>{' '}
                    et{' '}
                    <Link href="/privacy" className="text-[var(--color-primary)] hover:underline">
                        Confidentialité
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
