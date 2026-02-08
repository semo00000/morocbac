'use client';

import { useState, useCallback, useEffect, createContext, useContext } from 'react';
import { useUserStore } from '@/lib/store';

type Language = 'fr' | 'ar';

interface TranslationContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (text: string) => string;
    translateAsync: (text: string) => Promise<string>;
    isRTL: boolean;
}

const TranslationContext = createContext<TranslationContextType | null>(null);

// In-memory cache for translations
const translationCache: Record<string, Record<Language, string>> = {};

// Common UI translations (preloaded for instant access)
const UI_TRANSLATIONS: Record<string, Record<Language, string>> = {
    // Navigation
    'Accueil': { fr: 'Accueil', ar: 'الرئيسية' },
    'Matières': { fr: 'Matières', ar: 'المواد' },
    'Pratique': { fr: 'Pratique', ar: 'التدريب' },
    'Classement': { fr: 'Classement', ar: 'الترتيب' },
    'Succès': { fr: 'Succès', ar: 'الإنجازات' },
    'Profil': { fr: 'Profil', ar: 'الملف الشخصي' },

    // Subjects
    'Mathématiques': { fr: 'Mathématiques', ar: 'الرياضيات' },
    'Physique': { fr: 'Physique', ar: 'الفيزياء' },
    'Chimie': { fr: 'Chimie', ar: 'الكيمياء' },
    'SVT': { fr: 'SVT', ar: 'علوم الحياة والأرض' },

    // Actions
    'Continuer': { fr: 'Continuer', ar: 'متابعة' },
    'Commencer': { fr: 'Commencer', ar: 'ابدأ' },
    'Retour': { fr: 'Retour', ar: 'رجوع' },
    'Suivant': { fr: 'Suivant', ar: 'التالي' },
    'Précédent': { fr: 'Précédent', ar: 'السابق' },
    'Valider': { fr: 'Valider', ar: 'تأكيد' },
    'Annuler': { fr: 'Annuler', ar: 'إلغاء' },
    'Fermer': { fr: 'Fermer', ar: 'إغلاق' },

    // Stats
    'XP': { fr: 'XP', ar: 'نقاط الخبرة' },
    'Série': { fr: 'Série', ar: 'السلسلة' },
    'jours': { fr: 'jours', ar: 'أيام' },
    'Leçons': { fr: 'Leçons', ar: 'الدروس' },
    'Exercices': { fr: 'Exercices', ar: 'التمارين' },

    // Difficulty
    'Facile': { fr: 'Facile', ar: 'سهل' },
    'Intermédiaire': { fr: 'Intermédiaire', ar: 'متوسط' },
    'Avancé': { fr: 'Avancé', ar: 'متقدم' },

    // Status
    'Terminé': { fr: 'Terminé', ar: 'مكتمل' },
    'En cours': { fr: 'En cours', ar: 'جاري' },
    'Verrouillé': { fr: 'Verrouillé', ar: 'مغلق' },

    // Common phrases
    'Bien joué!': { fr: 'Bien joué!', ar: 'أحسنت!' },
    'Essaie encore': { fr: 'Essaie encore', ar: 'حاول مرة أخرى' },
    'Voir la solution': { fr: 'Voir la solution', ar: 'اظهر الحل' },
    'Indice': { fr: 'Indice', ar: 'تلميح' },
    'Chargement...': { fr: 'Chargement...', ar: '...جاري التحميل' },

    // Pricing
    'Gratuit': { fr: 'Gratuit', ar: 'مجاني' },
    'Pro': { fr: 'Pro', ar: 'احترافي' },
    'Premium': { fr: 'Premium', ar: 'مميز' },

    // AI
    'Assistant IA': { fr: 'Assistant IA', ar: 'المساعد الذكي' },
    'Pose ta question...': { fr: 'Pose ta question...', ar: '...اطرح سؤالك' },
};

export function TranslationProvider({ children }: { children: React.ReactNode }) {
    const { preferences, setLanguage: setStoreLang } = useUserStore();
    const [language, setLanguageState] = useState<Language>(preferences.language);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        setLanguageState(preferences.language);
        setIsReady(true);
    }, [preferences.language]);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
        setStoreLang(lang);

        // Update document direction for RTL support
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
    }, [setStoreLang]);

    // Synchronous translation for preloaded UI strings
    const t = useCallback((text: string): string => {
        // Check preloaded translations
        if (UI_TRANSLATIONS[text]) {
            return UI_TRANSLATIONS[text][language];
        }

        // Check cache
        if (translationCache[text]?.[language]) {
            return translationCache[text][language];
        }

        // Return original if no translation found
        return text;
    }, [language]);

    // Async translation for dynamic content
    const translateAsync = useCallback(async (text: string): Promise<string> => {
        if (language === 'fr') return text; // No translation needed

        // Check preloaded
        if (UI_TRANSLATIONS[text]) {
            return UI_TRANSLATIONS[text][language];
        }

        // Check cache
        if (translationCache[text]?.[language]) {
            return translationCache[text][language];
        }

        // Fetch from API
        try {
            const response = await fetch(`/api/translate?text=${encodeURIComponent(text)}&lang=${language}`);
            const data = await response.json();

            // Cache result
            if (!translationCache[text]) {
                translationCache[text] = {} as Record<Language, string>;
            }
            translationCache[text][language] = data.translation;

            return data.translation;
        } catch (error) {
            console.error('Translation error:', error);
            return text;
        }
    }, [language]);

    const isRTL = language === 'ar';

    return (
        <TranslationContext.Provider value={{ language, setLanguage, t, translateAsync, isRTL }}>
            {isReady ? children : null}
        </TranslationContext.Provider>
    );
}

export function useTranslation() {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error('useTranslation must be used within TranslationProvider');
    }
    return context;
}

// Hook for translating dynamic content with loading state
export function useAsyncTranslation(text: string) {
    const { translateAsync, language } = useTranslation();
    const [translated, setTranslated] = useState(text);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let cancelled = false;

        setLoading(true);
        translateAsync(text).then(result => {
            if (!cancelled) {
                setTranslated(result);
                setLoading(false);
            }
        });

        return () => { cancelled = true; };
    }, [text, translateAsync, language]);

    return { translated, loading };
}
