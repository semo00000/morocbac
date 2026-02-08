'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    BookOpen,
    FileText,
    ClipboardList,
    Filter,
    ChevronRight,
    Loader2,
    FolderOpen
} from 'lucide-react';

interface ContentBrowserProps {
    defaultGrade?: '1Bac' | '2Bac';
    onSelectContent?: (content: ContentItem) => void;
}

interface ContentItem {
    id: string;
    filePath: string;
    grade: string;
    subject: string;
    contentType: 'cours' | 'exercices' | 'resume' | 'other';
    topicName: string | null;
    pageCount: number;
}

const CONTENT_TYPES = [
    { id: 'cours', label: 'Cours', icon: BookOpen, color: 'text-blue-400' },
    { id: 'exercices', label: 'Exercices', icon: ClipboardList, color: 'text-green-400' },
    { id: 'resume', label: 'Résumés', icon: FileText, color: 'text-purple-400' },
];

export default function ContentBrowser({ defaultGrade = '2Bac', onSelectContent }: ContentBrowserProps) {
    const [grade, setGrade] = useState<'1Bac' | '2Bac'>(defaultGrade);
    const [contentType, setContentType] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [content, setContent] = useState<ContentItem[]>([]);
    const [subjects, setSubjects] = useState<string[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch content when filters change
    useEffect(() => {
        fetchContent();
    }, [grade, contentType, selectedSubject]);

    const fetchContent = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            params.set('grade', grade);
            if (contentType) params.set('type', contentType);
            if (selectedSubject) params.set('subject', selectedSubject);
            if (searchQuery) params.set('search', searchQuery);

            const response = await fetch(`/api/content?${params}`);
            if (!response.ok) throw new Error('Failed to fetch content');

            const data = await response.json();
            setContent(data.content || []);
            setSubjects(data.subjects || []);
        } catch (error) {
            console.error('Content fetch error:', error);
            setContent([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = () => {
        fetchContent();
    };

    const filteredContent = content.filter(item => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            item.topicName?.toLowerCase().includes(query) ||
            item.subject.toLowerCase().includes(query) ||
            item.filePath.toLowerCase().includes(query)
        );
    });

    const getContentIcon = (type: string) => {
        const found = CONTENT_TYPES.find(ct => ct.id === type);
        if (found) {
            const Icon = found.icon;
            return <Icon className={`w-5 h-5 ${found.color}`} />;
        }
        return <FileText className="w-5 h-5 text-gray-400" />;
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-3xl p-6 shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500">
                        <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Bibliothèque de Contenu</h2>
                        <p className="text-[var(--color-text-secondary)] text-sm">847+ documents BAC</p>
                    </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap gap-3 mb-6">
                    {/* Grade Toggle */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                        {(['1Bac', '2Bac'] as const).map((g) => (
                            <button
                                key={g}
                                onClick={() => setGrade(g)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${grade === g
                                    ? 'bg-[var(--color-primary)] text-white'
                                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                                    }`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>

                    {/* Content Type Pills */}
                    <div className="flex gap-2">
                        {CONTENT_TYPES.map((ct) => (
                            <button
                                key={ct.id}
                                onClick={() => setContentType(contentType === ct.id ? null : ct.id)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${contentType === ct.id
                                    ? 'bg-[var(--color-surface)] shadow-md border border-[var(--color-border)]'
                                    : 'bg-gray-100 dark:bg-gray-800/50 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-800'
                                    }`}
                            >
                                <ct.icon className={`w-4 h-4 ${ct.color}`} />
                                {ct.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative mb-6">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-secondary)]" />
                    <input
                        type="text"
                        placeholder="Rechercher un sujet, topic..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-[var(--color-border)] rounded-xl placeholder-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50 focus:border-[var(--color-primary)]"
                    />
                </div>

                {/* Subject Filter */}
                {subjects.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                            <Filter className="w-4 h-4 text-[var(--color-text-secondary)]" />
                            <span className="text-sm text-[var(--color-text-secondary)]">Matières</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {subjects.slice(0, 6).map((sub) => (
                                <button
                                    key={sub}
                                    onClick={() => setSelectedSubject(selectedSubject === sub ? null : sub)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedSubject === sub
                                        ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                                        : 'bg-gray-100 dark:bg-gray-800/50 text-[var(--color-text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    {sub.length > 25 ? sub.slice(0, 25) + '...' : sub}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Content List */}
                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 text-[var(--color-primary)] animate-spin" />
                        </div>
                    ) : filteredContent.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="w-12 h-12 text-[var(--color-text-secondary)] mx-auto mb-3" />
                            <p className="text-[var(--color-text-secondary)]">Aucun contenu trouvé</p>
                            <p className="text-[var(--color-text-secondary)] text-sm opacity-60">Exécutez le script d&apos;extraction</p>
                        </div>
                    ) : (
                        filteredContent.map((item) => (
                            <motion.button
                                key={item.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                whileHover={{ scale: 1.01 }}
                                onClick={() => onSelectContent?.(item)}
                                className="w-full flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group text-left"
                            >
                                {getContentIcon(item.contentType)}
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">
                                        {item.topicName || item.filePath.split('/').pop()}
                                    </p>
                                    <p className="text-[var(--color-text-secondary)] text-sm truncate">
                                        {item.subject} • {item.pageCount} pages
                                    </p>
                                </div>
                                <ChevronRight className="w-5 h-5 text-[var(--color-text-secondary)] group-hover:text-[var(--color-text)] transition-colors" />
                            </motion.button>
                        ))
                    )}
                </div>

                {/* Stats Footer */}
                <div className="mt-4 pt-4 border-t border-[var(--color-border)] flex justify-between text-sm text-[var(--color-text-secondary)]">
                    <span>{filteredContent.length} documents</span>
                    <span>{grade}</span>
                </div>
            </motion.div>
        </div>
    );
}
