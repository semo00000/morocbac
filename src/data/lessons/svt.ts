import type { Lesson, LessonContent } from '../types';

export const SVT_LESSONS: Lesson[] = [
    {
        id: 'genetique-heredite',
        title: 'Génétique et Hérédité',
        description: 'ADN, gènes, transmission des caractères',
        duration: 50,
        lessonCount: 13,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'systeme-immunitaire',
        title: 'Système Immunitaire',
        description: 'Immunité innée et adaptative, vaccins',
        duration: 55,
        lessonCount: 14,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'reproduction-humaine',
        title: 'Reproduction Humaine',
        description: 'Gamètes, fécondation, développement',
        duration: 45,
        lessonCount: 11,
        difficulty: 'Facile',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'ecologie',
        title: 'Écologie et Environnement',
        description: 'Écosystèmes, chaînes alimentaires, biodiversité',
        duration: 40,
        lessonCount: 10,
        difficulty: 'Facile',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'geologie',
        title: 'Géologie',
        description: 'Tectonique des plaques, séismes, volcans',
        duration: 50,
        lessonCount: 12,
        difficulty: 'Intermédiaire',
        unlocked: false,
        completed: false,
        progress: 0,
    },
];

export const SVT_CONTENT: Record<string, LessonContent> = {
    'genetique-heredite': {
        title: 'Génétique et Hérédité',
        sections: [
            {
                id: 1,
                type: 'theory',
                title: 'Structure de l\'ADN',
                content: `
## L'ADN: Support de l'information génétique

L'**ADN** (Acide DésoxyriboNucléique) est une molécule présente dans toutes les cellules vivantes.

### Structure

- **Double hélice** formée de 2 brins complémentaires
- Chaque brin est composé de **nucléotides**
- Un nucléotide = base azotée + sucre (désoxyribose) + phosphate

### Les 4 bases azotées

| Base | Abréviation | Complémentaire |
|------|-------------|----------------|
| Adénine | A | T (Thymine) |
| Thymine | T | A (Adénine) |
| Guanine | G | C (Cytosine) |
| Cytosine | C | G (Guanine) |

### Règle de Chargaff

Dans l'ADN: **A = T** et **G = C**

### Du gène à la protéine

1. **Transcription** : ADN → ARN messager (dans le noyau)
2. **Traduction** : ARN → Protéine (dans le cytoplasme)
                `,
                completed: false,
            },
            {
                id: 2,
                type: 'exercise',
                title: 'Complémentarité des bases',
                problem: 'Soit le brin d\'ADN suivant: 5\' - ATGCCGAATTC - 3\'. Écrivez le brin complémentaire.',
                hints: [
                    'A se lie avec T, et G se lie avec C',
                    'Le brin complémentaire est antiparallèle (3\' → 5\')',
                    'Remplacez chaque base par sa complémentaire',
                ],
                solution: '3\' - TACGGCTTAAG - 5\' (ou écrit dans le sens conventionnel: 5\' - GAATTCGGCAT - 3\')',
                completed: false,
            },
        ],
    },
};
