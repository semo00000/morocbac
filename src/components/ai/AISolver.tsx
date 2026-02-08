'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles, X, Maximize2, Minimize2 } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { cn } from '@/lib/utils';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface AISolverProps {
    subject?: string;
    context?: string;
    onClose?: () => void;
    minimized?: boolean;
    onToggleSize?: () => void;
}

export function AISolver({ subject, context, onClose, minimized = false, onToggleSize }: AISolverProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await fetch('/api/ai/solve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage.content,
                    subject,
                    context,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Erreur API');
            }

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Désolé, une erreur s\'est produite. Réessaie dans quelques instants.',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const formatContent = (content: string) => {
        return content.split('\n').map((line, i) => {
            if (line.startsWith('## ')) {
                return <h3 key={i} className="text-lg font-bold mt-4 mb-2 text-[var(--color-primary)]">{line.slice(3)}</h3>;
            }
            if (line.startsWith('### ')) {
                return <h4 key={i} className="font-semibold mt-3 mb-1">{line.slice(4)}</h4>;
            }
            if (line.startsWith('- ')) {
                return <li key={i} className="ml-4 mb-1">{line.slice(2)}</li>;
            }
            if (line.match(/^\d+\./)) {
                return <li key={i} className="ml-4 mb-1 list-decimal">{line.replace(/^\d+\./, '')}</li>;
            }
            if (line.trim()) {
                return <p key={i} className="mb-2">{line}</p>;
            }
            return null;
        });
    };

    if (minimized) {
        return (
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="fixed bottom-24 right-4 md:bottom-8 z-50"
            >
                <button
                    onClick={onToggleSize}
                    className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform"
                >
                    <Bot className="w-6 h-6" />
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-4 md:bottom-8 w-[calc(100%-2rem)] max-w-md h-[500px] z-50"
        >
            <Card className="h-full flex flex-col overflow-hidden shadow-2xl border-2 border-purple-200 dark:border-purple-800">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)] bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Assistant IA</h3>
                            <p className="text-xs text-white/80">Powered by Llama 3.3</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {onToggleSize && (
                            <button onClick={onToggleSize} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                <Minimize2 className="w-4 h-4" />
                            </button>
                        )}
                        {onClose && (
                            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && (
                        <div className="text-center py-8">
                            <Bot className="w-12 h-12 mx-auto text-purple-400 mb-4" />
                            <h4 className="font-semibold mb-2">Salut! Je suis ton assistant 🇲🇦</h4>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                Pose-moi n&apos;importe quelle question sur tes cours. Je t&apos;expliquerai étape par étape!
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2 justify-center">
                                {[
                                    'Comment résoudre une équation du 2nd degré?',
                                    'Explique-moi les dérivées',
                                    'C\'est quoi la mitose?',
                                ].map((suggestion, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setInput(suggestion)}
                                        className="text-xs px-3 py-1.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((message) => (
                        <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                'flex gap-3',
                                message.role === 'user' ? 'flex-row-reverse' : ''
                            )}
                        >
                            <div className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                                message.role === 'user'
                                    ? 'bg-purple-100 dark:bg-purple-900/50'
                                    : 'bg-gradient-to-br from-purple-500 to-pink-500'
                            )}>
                                {message.role === 'user' ? (
                                    <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                ) : (
                                    <Bot className="w-4 h-4 text-white" />
                                )}
                            </div>
                            <div className={cn(
                                'max-w-[80%] rounded-2xl px-4 py-3',
                                message.role === 'user'
                                    ? 'bg-purple-600 text-white rounded-br-sm'
                                    : 'bg-gray-100 dark:bg-gray-800 rounded-bl-sm'
                            )}>
                                {message.role === 'user' ? (
                                    <p>{message.content}</p>
                                ) : (
                                    <div className="text-sm prose-sm">
                                        {formatContent(message.content)}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}

                    {loading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-3"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-3">
                                <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
                            </div>
                        </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={sendMessage} className="p-4 border-t border-[var(--color-border)]">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Pose ta question..."
                            disabled={loading}
                            className="flex-1 px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                        />
                        <Button type="submit" disabled={loading || !input.trim()}>
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </form>
            </Card>
        </motion.div>
    );
}
