// Services index - explicit exports to avoid ambiguity
// Prefer API-based functions from lessons.ts

// Lesson and content functions
export {
    getLessons,
    getLessonContent,
    getQuestions,
    submitAnswer
} from './lessons';

// API-based progress functions (use these for Supabase sync)
export {
    getUserProgress,
    addXP,
    updateStreak,
    completeLesson,
    getAchievements,
    unlockAchievement,
    getLeaderboard
} from './lessons';

// Local store progress functions (for offline/instant updates)
export {
    updateSubjectProgress as updateLocalSubjectProgress,
    getProgress as getLocalProgress,
    getTotalProgress as getLocalTotalProgress
} from './progress';

// Type exports
export type { ProgressUpdate } from './progress';
