import type { Lesson, LessonContent } from '../types';

export const PHYSICS_LESSONS: Lesson[] = [
    {
        id: 'mecanique-newton',
        title: 'Mécanique Newtonienne',
        description: 'Lois de Newton, forces et mouvement',
        duration: 50,
        lessonCount: 14,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'energie-travail',
        title: 'Énergie et Travail',
        description: 'Conservation de l\'énergie, travail d\'une force',
        duration: 45,
        lessonCount: 12,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'ondes-mecaniques',
        title: 'Ondes Mécaniques',
        description: 'Propagation, réflexion, réfraction des ondes',
        duration: 55,
        lessonCount: 15,
        difficulty: 'Avancé',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'electricite',
        title: 'Électricité',
        description: 'Circuits, lois de Kirchhoff, condensateurs',
        duration: 60,
        lessonCount: 16,
        difficulty: 'Avancé',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'optique',
        title: 'Optique Géométrique',
        description: 'Lentilles, miroirs, formation d\'images',
        duration: 40,
        lessonCount: 10,
        difficulty: 'Facile',
        unlocked: false,
        completed: false,
        progress: 0,
    },
];

export const PHYSICS_CONTENT: Record<string, LessonContent> = {
    'mecanique-newton': {
        title: 'Mécanique Newtonienne',
        sections: [
            {
                id: 1,
                type: 'theory',
                title: 'Les 3 Lois de Newton',
                content: `
## Introduction

La **mécanique newtonienne** est la base de la physique classique. Elle décrit le mouvement des objets sous l'effet des forces.

### Première Loi - Principe d'inertie

Un corps reste au repos ou en mouvement rectiligne uniforme si la somme des forces qui s'exercent sur lui est nulle.

$$\\sum \\vec{F} = \\vec{0} \\Rightarrow \\vec{v} = \\text{constante}$$

### Deuxième Loi - Principe fondamental

La somme des forces est égale au produit de la masse par l'accélération.

$$\\sum \\vec{F} = m \\cdot \\vec{a}$$

### Troisième Loi - Action-réaction

Si un corps A exerce une force sur un corps B, alors B exerce sur A une force opposée.

$$\\vec{F}_{A/B} = -\\vec{F}_{B/A}$$
                `,
                completed: false,
            },
            {
                id: 2,
                type: 'exercise',
                title: 'Application: Chute libre',
                problem: 'Un objet de masse m = 2 kg est lâché sans vitesse initiale. Calculer sa vitesse après 3 secondes de chute. (g = 10 m/s²)',
                hints: [
                    'En chute libre, la seule force est le poids: P = m × g',
                    'L\'accélération est a = g = 10 m/s²',
                    'Pour une accélération constante: v = v₀ + a × t',
                ],
                solution: 'v = v₀ + g × t = 0 + 10 × 3 = 30 m/s',
                completed: false,
            },
        ],
    },
};
