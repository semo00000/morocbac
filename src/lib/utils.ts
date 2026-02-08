import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('fr-MA').format(num);
}

export function calculateStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const sortedDates = dates
    .map(d => { const date = new Date(d); date.setHours(0, 0, 0, 0); return date; })
    .sort((a, b) => b.getTime() - a.getTime());
  
  let streak = 0;
  let currentDate = today;
  
  for (const date of sortedDates) {
    const diff = Math.floor((currentDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diff <= 1) {
      streak++;
      currentDate = date;
    } else {
      break;
    }
  }
  
  return streak;
}

export function getMasteryLevel(score: number): { level: number; label: string; color: string } {
  if (score >= 90) return { level: 5, label: 'Maîtrisé', color: 'text-green-500' };
  if (score >= 75) return { level: 4, label: 'Avancé', color: 'text-blue-500' };
  if (score >= 60) return { level: 3, label: 'Intermédiaire', color: 'text-yellow-500' };
  if (score >= 40) return { level: 2, label: 'Débutant', color: 'text-orange-500' };
  return { level: 1, label: 'À découvrir', color: 'text-gray-500' };
}

export const SUBJECTS = [
  { id: 'math', name: 'Mathématiques', icon: '📐', color: 'math', gradient: 'from-purple-500 to-purple-400' },
  { id: 'physics', name: 'Physique', icon: '⚡', color: 'physics', gradient: 'from-blue-500 to-blue-400' },
  { id: 'chemistry', name: 'Chimie', icon: '🧪', color: 'chemistry', gradient: 'from-green-500 to-green-400' },
  { id: 'svt', name: 'SVT', icon: '🧬', color: 'svt', gradient: 'from-amber-500 to-amber-400' },
] as const;

export type SubjectId = typeof SUBJECTS[number]['id'];
