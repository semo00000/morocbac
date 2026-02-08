/**
 * @deprecated This module contains mock data for development purposes only.
 * 
 * DO NOT USE IN PRODUCTION.
 * 
 * Production code should use:
 * - Server Components: Import from `@/lib/supabase/services`
 * - Client Components: Use React Query hooks from `@/hooks`
 * - Mutations: Use Server Actions from `@/app/actions`
 * 
 * This module will be removed in a future version.
 */

// Re-export types only (these are still useful during transition)
export type { Lesson, LessonContent, TheorySection, ExerciseSection, Section, Question, SubjectData } from './types';

// DEPRECATED: Mock data exports
// These are kept only for backward compatibility
// All new code should fetch from Supabase

console.warn(
    '[DEPRECATION] @/data is deprecated. Use @/lib/supabase/services for Server Components, @/hooks for Client Components, or @/app/actions for mutations.'
);

export { MATH_LESSONS, MATH_CONTENT } from './lessons/math';
export { PHYSICS_LESSONS, PHYSICS_CONTENT } from './lessons/physics';
export { CHEMISTRY_LESSONS, CHEMISTRY_CONTENT } from './lessons/chemistry';
export { SVT_LESSONS, SVT_CONTENT } from './lessons/svt';
export { QUESTIONS } from './questions';
