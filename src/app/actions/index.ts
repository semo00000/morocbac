/**
 * Server Actions - Re-export all actions
 */

export { completeLesson, markSectionComplete } from './lessons.actions';
export type { ActionResult } from './lessons.actions';
export { addXP, updateStreak, submitAnswer, unlockAchievement } from './progress.actions';
export type { AnswerResult } from './progress.actions';
