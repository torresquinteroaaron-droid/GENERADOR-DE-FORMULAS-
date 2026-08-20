import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Language, Translations } from './types';
import { esTranslations } from './es';
import { enTranslations } from './en';

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (path: string, fallback?: string) => string;
  translations: Translations;
  formatNumber: (val: number, decimals?: number) => string;
  formatMass: (gMol: number) => string;
  formatEnergy: (kJ: number) => string;
  formatAngle: (degrees: number) => string;
  formatDistance: (angstroms: number) => string;
  formatTemperature: (kelvinOrCelsius: number, unit?: '°C' | 'K') => string;
  formatDate: (timestamp: number) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

const STORAGE_KEY = 'chemview_preferred_lang';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to Spanish as requested: "toda la interfaz debe estar en español"
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'es' || saved === 'en') return saved;
      return 'es';
    } catch {
      return 'es';
    }
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    try {
      localStorage.setItem(STORAGE_KEY, newLang);
      document.documentElement.lang = newLang;
    } catch (e) {
      console.warn('Could not save language preference', e);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const translations = useMemo(() => {
    return lang === 'es' ? esTranslations : enTranslations;
  }, [lang]);

  // Deep dot-notation translation getter (e.g. t('nav.inspectorMode'))
  const t = (path: string, fallback?: string): string => {
    const keys = path.split('.');
    let current: any = translations;

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        // If not found in current language, try Spanish fallback, then English, then parameter
        let fallbackVal: any = esTranslations;
        for (const fbKey of keys) {
          if (fallbackVal && typeof fallbackVal === 'object' && fbKey in fallbackVal) {
            fallbackVal = fallbackVal[fbKey];
          } else {
            fallbackVal = undefined;
            break;
          }
        }
        if (typeof fallbackVal === 'string') return fallbackVal;
        return fallback || path;
      }
    }

    return typeof current === 'string' ? current : fallback || path;
  };

  // Locale-sensitive number formatting
  const formatNumber = (val: number, decimals: number = 2): string => {
    if (isNaN(val) || val === null || val === undefined) return '0';
    const locale = lang === 'es' ? 'es-ES' : 'en-US';
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    }).format(val);
  };

  const formatMass = (gMol: number): string => {
    return `${formatNumber(gMol, 3)} g/mol`;
  };

  const formatEnergy = (kJ: number): string => {
    return `${formatNumber(kJ, 1)} kJ/mol`;
  };

  const formatAngle = (degrees: number): string => {
    return `${formatNumber(degrees, 1)}°`;
  };

  const formatDistance = (angstroms: number): string => {
    return `${formatNumber(angstroms, 2)} Å`;
  };

  const formatTemperature = (val: number, unit: '°C' | 'K' = 'K'): string => {
    return `${formatNumber(val, 0)} ${unit}`;
  };

  const formatDate = (timestamp: number): string => {
    const locale = lang === 'es' ? 'es-ES' : 'en-US';
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(timestamp));
  };

  const value = {
    lang,
    setLang,
    t,
    translations,
    formatNumber,
    formatMass,
    formatEnergy,
    formatAngle,
    formatDistance,
    formatTemperature,
    formatDate,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
