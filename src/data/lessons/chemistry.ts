import type { Lesson, LessonContent } from '../types';

export const CHEMISTRY_LESSONS: Lesson[] = [
    {
        id: 'reactions-acide-base',
        title: 'Réactions Acide-Base',
        description: 'pH, couples acide-base, titrages',
        duration: 55,
        lessonCount: 14,
        difficulty: 'Intermédiaire',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'oxydoreduction',
        title: 'Oxydoréduction',
        description: 'Réactions redox, piles électrochimiques',
        duration: 50,
        lessonCount: 13,
        difficulty: 'Avancé',
        unlocked: true,
        completed: false,
        progress: 0,
    },
    {
        id: 'cinetique-chimique',
        title: 'Cinétique Chimique',
        description: 'Vitesse de réaction, facteurs cinétiques',
        duration: 45,
        lessonCount: 11,
        difficulty: 'Intermédiaire',
        unlocked: false,
        completed: false,
        progress: 0,
    },
    {
        id: 'chimie-organique',
        title: 'Chimie Organique',
        description: 'Alcanes, alcènes, fonctions organiques',
        duration: 60,
        lessonCount: 16,
        difficulty: 'Avancé',
        unlocked: false,
        completed: false,
        progress: 0,
    },
];

export const CHEMISTRY_CONTENT: Record<string, LessonContent> = {
    'reactions-acide-base': {
        title: 'Réactions Acide-Base',
        sections: [
            {
                id: 1,
                type: 'theory',
                title: 'Le pH et les acides-bases',
                content: `
## Définition du pH

Le **pH** mesure l'acidité ou la basicité d'une solution aqueuse.

$$pH = -\\log[H_3O^+]$$

### Échelle de pH

- **pH < 7** : Solution acide
- **pH = 7** : Solution neutre
- **pH > 7** : Solution basique

### Couples Acide-Base

Un **couple acide-base** est noté AH/A⁻ où:
- AH est l'acide (donneur de H⁺)
- A⁻ est la base conjuguée (accepteur de H⁺)

### Exemples de couples

| Couple | Acide | Base |
|--------|-------|------|
| CH₃COOH/CH₃COO⁻ | Acide acétique | Ion acétate |
| NH₄⁺/NH₃ | Ion ammonium | Ammoniac |
| H₂O/OH⁻ | Eau | Ion hydroxyde |
                `,
                completed: false,
            },
            {
                id: 2,
                type: 'exercise',
                title: 'Calcul de pH',
                problem: 'Calculer le pH d\'une solution d\'acide chlorhydrique HCl de concentration C = 0,01 mol/L.',
                hints: [
                    'HCl est un acide fort, il est totalement dissocié',
                    '[H₃O⁺] = C = 0,01 mol/L',
                    'Utilisez la formule: pH = -log[H₃O⁺]',
                ],
                solution: 'pH = -log(0,01) = -log(10⁻²) = 2',
                completed: false,
            },
        ],
    },
};
