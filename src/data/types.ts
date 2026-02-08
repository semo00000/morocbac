// Shared types for lessons, questions, and content

import type { SubjectId } from '@/lib/utils';

export interface Lesson {
    id: string;
    title: string;
    description: string;
    duration: number;
    lessonCount: number;
    difficulty: 'Facile' | 'Intermédiaire' | 'Avancé';
    unlocked: boolean;
    completed: boolean;
    progress: number;
}

export interface TheorySection {
    id: number;
    type: 'theory';
    title: string;
    content: string;
    completed: boolean;
}

export interface ExerciseSection {
    id: number;
    type: 'exercise';
    title: string;
    problem: string;
    hints: string[];
    solution: string;
    completed: boolean;
}

export type Section = TheorySection | ExerciseSection;

export interface LessonContent {
    title: string;
    sections: Section[];
}

export interface Question {
    id: number;
    subject: SubjectId;
    topic: string;
    question: string;
    options: string[];
    correct: number;
    difficulty: 'Facile' | 'Moyen' | 'Difficile';
}

export interface SubjectData {
    lessons: Lesson[];
    content: Record<string, LessonContent>;
}
