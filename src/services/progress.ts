// Progress service - handles user progress updates
// Today: uses Zustand localStorage
// Tomorrow: syncs with Supabase

import type { SubjectId } from '@/lib/utils';
import { useUserStore } from '@/lib/store';

export interface ProgressUpdate {
    lessonsCompleted?: number;
    problemsSolved?: number;
    masteryScore?: number;
}

export function updateSubjectProgress(subjectId: SubjectId, update: ProgressUpdate) {
    const store = useUserStore.getState();
    store.updateSubjectProgress(subjectId, update);
}

export function addXP(amount: number) {
    const store = useUserStore.getState();
    store.addXP(amount);
}

export function updateStreak() {
    const store = useUserStore.getState();
    store.updateStreak();
}

export function getProgress(subjectId: SubjectId) {
    const store = useUserStore.getState();
    return store.progress.subjectProgress[subjectId];
}

export function getTotalProgress() {
    const store = useUserStore.getState();
    return store.progress;
}
