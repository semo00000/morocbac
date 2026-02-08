import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SubjectId } from './utils';

interface UserProgress {
    xp: number;
    streak: number;
    lastStudyDate: string | null;
    subjectProgress: Record<SubjectId, {
        lessonsCompleted: number;
        problemsSolved: number;
        masteryScore: number;
    }>;
}

interface UserState {
    user: {
        id: string | null;
        name: string | null;
        email: string | null;
        avatar: string | null;
    };
    progress: UserProgress;
    preferences: {
        darkMode: boolean;
        language: 'fr' | 'ar';
        notifications: boolean;
    };
    setUser: (user: UserState['user']) => void;
    addXP: (amount: number) => void;
    updateStreak: () => void;
    updateSubjectProgress: (subject: SubjectId, update: Partial<UserProgress['subjectProgress'][SubjectId]>) => void;
    toggleDarkMode: () => void;
    setLanguage: (lang: 'fr' | 'ar') => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set, get) => ({
            user: {
                id: null,
                name: null,
                email: null,
                avatar: null,
            },
            progress: {
                xp: 0,
                streak: 0,
                lastStudyDate: null,
                subjectProgress: {
                    math: { lessonsCompleted: 0, problemsSolved: 0, masteryScore: 0 },
                    physics: { lessonsCompleted: 0, problemsSolved: 0, masteryScore: 0 },
                    chemistry: { lessonsCompleted: 0, problemsSolved: 0, masteryScore: 0 },
                    svt: { lessonsCompleted: 0, problemsSolved: 0, masteryScore: 0 },
                },
            },
            preferences: {
                darkMode: false,
                language: 'fr',
                notifications: true,
            },
            setUser: (user) => set({ user }),
            addXP: (amount) => set((state) => ({
                progress: { ...state.progress, xp: state.progress.xp + amount }
            })),
            updateStreak: () => {
                const today = new Date().toDateString();
                const { lastStudyDate, streak } = get().progress;

                if (lastStudyDate === today) return;

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const isConsecutive = lastStudyDate === yesterday.toDateString();

                set((state) => ({
                    progress: {
                        ...state.progress,
                        streak: isConsecutive ? streak + 1 : 1,
                        lastStudyDate: today,
                    }
                }));
            },
            updateSubjectProgress: (subject, update) => set((state) => ({
                progress: {
                    ...state.progress,
                    subjectProgress: {
                        ...state.progress.subjectProgress,
                        [subject]: { ...state.progress.subjectProgress[subject], ...update }
                    }
                }
            })),
            toggleDarkMode: () => {
                const newDarkMode = !get().preferences.darkMode;

                // Update store
                set((state) => ({
                    preferences: { ...state.preferences, darkMode: newDarkMode }
                }));

                // Apply/remove dark class on HTML element
                if (typeof window !== 'undefined') {
                    if (newDarkMode) {
                        document.documentElement.classList.add('dark');
                        localStorage.setItem('darkMode', 'true');
                    } else {
                        document.documentElement.classList.remove('dark');
                        localStorage.setItem('darkMode', 'false');
                    }
                }
            },
            setLanguage: (language) => set((state) => ({
                preferences: { ...state.preferences, language }
            })),
        }),
        {
            name: 'morocbac-user-storage',
        }
    )
);
