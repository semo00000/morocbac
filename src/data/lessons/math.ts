import type { Lesson, LessonContent } from '../types';

export const MATH_LESSONS: Lesson[] = [
    {
        id: 'suites-numeriques',
        title: 'Les Suites Numériques',
        description: 'Suites arithmétiques, géométriques, et récurrentes',
        duration: 45,
        lessonCount: 12,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 25,
    },
    {
        id: 'limites-fonctions',
        title: 'Limites et Continuité',
        description: 'Calcul de limites, théorèmes fondamentaux',
        duration: 60,
        lessonCount: 15,
        difficulty: 'Avancé',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'derivees',
        title: 'Dérivation',
        description: 'Règles de dérivation et applications',
        duration: 50,
        lessonCount: 14,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'integration',
        title: 'Intégration',
        description: 'Primitives, intégrales définies, calcul d\'aires',
        duration: 55,
        lessonCount: 16,
        difficulty: 'Avancé',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'nombres-complexes',
        title: 'Nombres Complexes',
        description: 'Forme algébrique, trigonométrique, exponentielle',
        duration: 40,
        lessonCount: 10,
        difficulty: 'Avancé',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'probabilites',
        title: 'Probabilités',
        description: 'Variables aléatoires, lois de probabilité',
        duration: 45,
        lessonCount: 12,
        difficulty: 'Intermédiaire',
        unlocked: false,
        completed: false,
        progress: 0,
    },
];

export const MATH_CONTENT: Record<string, LessonContent> = {
    'suites-numeriques': {
        title: 'Les Suites Numériques',
        sections: [
            {
                id: 1,
                type: 'theory',
                title: 'Introduction aux Suites',
                content: `
## Définition

Une **suite numérique** est une fonction de ℕ (ou une partie de ℕ) vers ℝ.

On note généralement une suite $(u_n)_{n \\in \\mathbb{N}}$ ou simplement $(u_n)$.

### Notation
- $u_n$ désigne le terme général de la suite
- $u_0$ ou $u_1$ désigne le premier terme
- $n$ est appelé l'indice ou le rang

### Exemple
La suite $(u_n)$ définie par $u_n = 2n + 1$ pour tout $n \\in \\mathbb{N}$:
- $u_0 = 1$
- $u_1 = 3$  
- $u_2 = 5$
- ...
        `,
                completed: true,
            },
            {
                id: 2,
                type: 'theory',
                title: 'Suites Arithmétiques',
                content: `
## Suite Arithmétique

Une suite $(u_n)$ est **arithmétique** de raison $r$ si pour tout $n$:

$$u_{n+1} = u_n + r$$

### Formule du terme général
$$u_n = u_0 + n \\times r$$

### Somme des termes
$$S_n = \\frac{(n+1)(u_0 + u_n)}{2}$$

### Propriété caractéristique
Pour tout $n \\geq 1$: $u_n = \\frac{u_{n-1} + u_{n+1}}{2}$
        `,
                completed: false,
            },
            {
                id: 3,
                type: 'exercise',
                title: 'Exercice: Suite Arithmétique',
                problem: 'Soit $(u_n)$ une suite arithmétique de premier terme $u_0 = 3$ et de raison $r = 2$. Calculer $u_{10}$.',
                hints: [
                    'Utilisez la formule du terme général: $u_n = u_0 + n \\times r$',
                    'Remplacez $n$ par 10, $u_0$ par 3, et $r$ par 2',
                ],
                solution: '$u_{10} = u_0 + 10 \\times r = 3 + 10 \\times 2 = 3 + 20 = 23$',
                completed: false,
            },
        ],
    },
};
