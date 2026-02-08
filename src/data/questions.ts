import type { Question } from './types';

export const QUESTIONS: Question[] = [
    {
        id: 1,
        subject: 'math',
        topic: 'Suites Numériques',
        question: 'Soit (uₙ) une suite arithmétique de premier terme u₀ = 5 et de raison r = 3. Quelle est la valeur de u₁₀?',
        options: ['32', '35', '38', '30'],
        correct: 1,
        difficulty: 'Facile',
    },
    {
        id: 2,
        subject: 'math',
        topic: 'Dérivation',
        question: 'Quelle est la dérivée de f(x) = x³ + 2x² - 5x + 1?',
        options: ['3x² + 4x - 5', '3x² + 2x - 5', 'x² + 4x - 5', '3x² + 4x + 1'],
        correct: 0,
        difficulty: 'Moyen',
    },
    {
        id: 3,
        subject: 'physics',
        topic: 'Mécanique',
        question: 'Un objet tombe en chute libre. Après 2 secondes, quelle est sa vitesse? (g = 10 m/s²)',
        options: ['10 m/s', '20 m/s', '30 m/s', '40 m/s'],
        correct: 1,
        difficulty: 'Facile',
    },
    {
        id: 4,
        subject: 'chemistry',
        topic: 'Réactions chimiques',
        question: 'Quelle est la formule de l\'eau?',
        options: ['H2O', 'CO2', 'NaCl', 'O2'],
        correct: 0,
        difficulty: 'Facile',
    },
    {
        id: 5,
        subject: 'svt',
        topic: 'Génétique',
        question: 'Combien de chromosomes possède une cellule humaine normale?',
        options: ['23', '46', '44', '48'],
        correct: 1,
        difficulty: 'Facile',
    },
];
