"use client";

import { useState, useEffect, useCallback } from 'react';

interface Locale {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  currency: string;
}

interface Translation {
  [key: string]: string | { [key: string]: string };
}

interface LocalizationSettings {
  locale: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  currency: string;
  autoDetect: boolean;
  translations: Record<string, Translation>;
}

const supportedLocales: Locale[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    rtl: false,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    numberFormat: '1,234.56',
    currency: 'USD'
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    numberFormat: '1.234,56',
    currency: 'EUR'
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    numberFormat: '1 234,56',
    currency: 'EUR'
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    rtl: false,
    dateFormat: 'DD.MM.YYYY',
    timeFormat: '24h',
    numberFormat: '1.234,56',
    currency: 'EUR'
  },
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    flag: '🇨🇳',
    rtl: false,
    dateFormat: 'YYYY年MM月DD日',
    timeFormat: '24h',
    numberFormat: '1,234.56',
    currency: 'CNY'
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    rtl: false,
    dateFormat: 'YYYY年MM月DD日',
    timeFormat: '24h',
    numberFormat: '1,234.56',
    currency: 'JPY'
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    rtl: true,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    numberFormat: '1,234.56',
    currency: 'SAR'
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    flag: '🇧🇷',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    numberFormat: '1.234,56',
    currency: 'BRL'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    numberFormat: '1,23,456.78',
    currency: 'INR'
  }
];

// Mock translations - in production, these would come from translation files
const mockTranslations: Record<string, Translation> = {
  en: {
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      search: 'Search',
      filter: 'Filter',
      sort: 'Sort',
      next: 'Next',
      previous: 'Previous',
      submit: 'Submit',
      reset: 'Reset'
    },
    navigation: {
      home: 'Home',
      explore: 'Explore',
      messages: 'Messages',
      profile: 'Profile',
      settings: 'Settings',
      help: 'Help',
      logout: 'Logout'
    },
    booking: {
      book_now: 'Book Now',
      check_in: 'Check In',
      check_out: 'Check Out',
      guests: 'Guests',
      nights: 'nights',
      total: 'Total',
      confirmation: 'Booking Confirmation',
      payment_required: 'Payment Required',
      booking_successful: 'Booking Successful!'
    },
    property: {
      bedrooms: 'Bedrooms',
      bathrooms: 'Bathrooms',
      amenities: 'Amenities',
      location: 'Location',
      price_per_night: 'Price per night',
      reviews: 'Reviews',
      host: 'Host',
      superhost: 'Superhost'
    },
    accessibility: {
      skip_to_main: 'Skip to main content',
      skip_to_navigation: 'Skip to navigation',
      screen_reader_only: 'Screen reader only',
      keyboard_navigation: 'Keyboard navigation',
      high_contrast: 'High contrast',
      large_text: 'Large text'
    }
  },
  es: {
    common: {
      loading: 'Cargando...',
      error: 'Error',
      success: 'Éxito',
      cancel: 'Cancelar',
      save: 'Guardar',
      delete: 'Eliminar',
      edit: 'Editar',
      close: 'Cerrar',
      search: 'Buscar',
      filter: 'Filtrar',
      sort: 'Ordenar',
      next: 'Siguiente',
      previous: 'Anterior',
      submit: 'Enviar',
      reset: 'Restablecer'
    },
    navigation: {
      home: 'Inicio',
      explore: 'Explorar',
      messages: 'Mensajes',
      profile: 'Perfil',
      settings: 'Configuración',
      help: 'Ayuda',
      logout: 'Cerrar sesión'
    },
    booking: {
      book_now: 'Reservar ahora',
      check_in: 'Entrada',
      check_out: 'Salida',
      guests: 'Huéspedes',
      nights: 'noches',
      total: 'Total',
      confirmation: 'Confirmación de reserva',
      payment_required: 'Pago requerido',
      booking_successful: '¡Reserva exitosa!'
    },
    property: {
      bedrooms: 'Dormitorios',
      bathrooms: 'Baños',
      amenities: 'Servicios',
      location: 'Ubicación',
      price_per_night: 'Precio por noche',
      reviews: 'Reseñas',
      host: 'Anfitrión',
      superhost: 'Superanfitrión'
    },
    accessibility: {
      skip_to_main: 'Saltar al contenido principal',
      skip_to_navigation: 'Saltar a la navegación',
      screen_reader_only: 'Solo para lector de pantalla',
      keyboard_navigation: 'Navegación con teclado',
      high_contrast: 'Alto contraste',
      large_text: 'Texto grande'
    }
  },
  fr: {
    common: {
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      cancel: 'Annuler',
      save: 'Enregistrer',
      delete: 'Supprimer',
      edit: 'Modifier',
      close: 'Fermer',
      search: 'Rechercher',
      filter: 'Filtrer',
      sort: 'Trier',
      next: 'Suivant',
      previous: 'Précédent',
      submit: 'Soumettre',
      reset: 'Réinitialiser'
    },
    navigation: {
      home: 'Accueil',
      explore: 'Explorer',
      messages: 'Messages',
      profile: 'Profil',
      settings: 'Paramètres',
      help: 'Aide',
      logout: 'Déconnexion'
    },
    booking: {
      book_now: 'Réserver maintenant',
      check_in: 'Arrivée',
      check_out: 'Départ',
      guests: 'Voyageurs',
      nights: 'nuits',
      total: 'Total',
      confirmation: 'Confirmation de réservation',
      payment_required: 'Paiement requis',
      booking_successful: 'Réservation réussie!'
    },
    property: {
      bedrooms: 'Chambres',
      bathrooms: 'Salles de bain',
      amenities: 'Équipements',
      location: 'Emplacement',
      price_per_night: 'Prix par nuit',
      reviews: 'Avis',
      host: 'Hôte',
      superhost: 'Superhôte'
    },
    accessibility: {
      skip_to_main: 'Aller au contenu principal',
      skip_to_navigation: 'Aller à la navigation',
      screen_reader_only: 'Lecteur d\'écran uniquement',
      keyboard_navigation: 'Navigation au clavier',
      high_contrast: 'Contraste élevé',
      large_text: 'Grand texte'
    }
  }
};

export const useLocalization = () => {
  // Detect user's locale from browser
  const detectLocale = useCallback((): string => {
    // Try browser language first
    const browserLang = navigator.language || (navigator as any).userLanguage;
    if (browserLang) {
      const langCode = browserLang.split('-')[0];
      if (supportedLocales.find(locale => locale.code === langCode)) {
        return langCode;
      }
    }

    // Fallback to English
    return 'en';
  }, []);

  // Detect user's timezone
  const detectTimezone = useCallback((): string => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  // Get initial settings from localStorage or defaults
  const getInitialSettings = (): LocalizationSettings => {
    if (typeof window !== 'undefined') {
      const savedSettings = localStorage.getItem('localization_settings');
      if (savedSettings) {
        try {
          return JSON.parse(savedSettings);
        } catch (error) {
          console.warn('Failed to parse saved localization settings:', error);
        }
      }
      
      // Auto-detect if no saved settings
      const detectedLocale = detectLocale();
      const detectedTimezone = detectTimezone();
      
      return {
        locale: detectedLocale,
        timezone: detectedTimezone,
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        numberFormat: '1,234.56',
        currency: 'USD',
        autoDetect: true,
        translations: mockTranslations
      };
    }
    
    return {
      locale: 'en',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      numberFormat: '1,234.56',
      currency: 'USD',
      autoDetect: true,
      translations: mockTranslations
    };
  };

  const [settings, setSettings] = useState<LocalizationSettings>(getInitialSettings);
  const [isLoading, setIsLoading] = useState(false);

  // Apply locale to document on mount and when locale changes
  useEffect(() => {
    document.documentElement.lang = settings.locale;
    const locale = supportedLocales.find(l => l.code === settings.locale);
    document.documentElement.dir = locale?.rtl ? 'rtl' : 'ltr';
  }, [settings.locale]);

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<LocalizationSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('localization_settings', JSON.stringify(updated));
  }, [settings]);

  // Get translation for a key
  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let translation: any = settings.translations[settings.locale];
    
    // Navigate through nested keys
    for (const k of keys) {
      translation = translation?.[k];
    }
    
    if (typeof translation !== 'string') {
      console.warn(`Translation not found for key: ${key}`);
      return key;
    }
    
    // Replace parameters in translation
    if (params) {
      return translation.replace(/\{\{(\w+)\}\}/g, (match, param) => {
        return String(params[param] || match);
      });
    }
    
    return translation;
  }, [settings.locale, settings.translations]);

  // Format date according to locale settings
  const formatDate = useCallback((date: Date, format?: string): string => {
    const dateFormat = format || settings.dateFormat;
    const locale = settings.locale;
    
    try {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(date);
    } catch {
      // Fallback formatting
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      return dateFormat
        .replace('YYYY', String(year))
        .replace('MM', month)
        .replace('DD', day);
    }
  }, [settings.locale, settings.dateFormat]);

  // Format time according to locale settings
  const formatTime = useCallback((date: Date, format?: string): string => {
    const timeFormat = format || settings.timeFormat;
    const locale = settings.locale;
    
    try {
      const options: Intl.DateTimeFormatOptions = {
        hour: '2-digit',
        minute: '2-digit'
      };
      
      if (timeFormat === '12h') {
        options.hour12 = true;
      }
      
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch {
      // Fallback formatting
      const hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      if (timeFormat === '12h') {
        const period = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
        return `${displayHours}:${minutes} ${period}`;
      }
      
      return `${String(hours).padStart(2, '0')}:${minutes}`;
    }
  }, [settings.locale, settings.timeFormat]);

  // Format date and time
  const formatDateTime = useCallback((date: Date): string => {
    return `${formatDate(date)} ${formatTime(date)}`;
  }, [formatDate, formatTime]);

  // Format number according to locale settings
  const formatNumber = useCallback((num: number, options?: {
    style?: 'decimal' | 'currency' | 'percent';
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
  }): string => {
    const locale = settings.locale;
    const currency = settings.currency;
    
    try {
      const formatOptions: Intl.NumberFormatOptions = {
        style: options?.style || 'decimal',
        minimumFractionDigits: options?.minimumFractionDigits,
        maximumFractionDigits: options?.maximumFractionDigits
      };
      
      if (options?.style === 'currency') {
        formatOptions.currency = currency;
      }
      
      return new Intl.NumberFormat(locale, formatOptions).format(num);
    } catch {
      // Fallback formatting
      return num.toLocaleString();
    }
  }, [settings.locale, settings.currency]);

  // Format currency
  const formatCurrency = useCallback((amount: number): string => {
    return formatNumber(amount, {
      style: 'currency',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }, [formatNumber]);

  // Format relative time
  const formatRelativeTime = useCallback((date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    const rtf = new Intl.RelativeTimeFormat(settings.locale, { numeric: 'auto' });
    
    if (diffInSeconds < 60) {
      return rtf.format(-diffInSeconds, 'second');
    } else if (diffInSeconds < 3600) {
      const diffInMinutes = Math.floor(diffInSeconds / 60);
      return rtf.format(-diffInMinutes, 'minute');
    } else if (diffInSeconds < 86400) {
      const diffInHours = Math.floor(diffInSeconds / 3600);
      return rtf.format(-diffInHours, 'hour');
    } else if (diffInSeconds < 2592000) {
      const diffInDays = Math.floor(diffInSeconds / 86400);
      return rtf.format(-diffInDays, 'day');
    } else {
      const diffInMonths = Math.floor(diffInSeconds / 2592000);
      return rtf.format(-diffInMonths, 'month');
    }
  }, [settings.locale]);

  // Get current locale info
  const getCurrentLocale = useCallback((): Locale | undefined => {
    return supportedLocales.find(locale => locale.code === settings.locale);
  }, [settings.locale]);

  // Change locale
  const changeLocale = useCallback((localeCode: string) => {
    setIsLoading(true);
    
    // Simulate loading translations
    setTimeout(() => {
      updateSettings({ locale: localeCode });
      setIsLoading(false);
    }, 500);
  }, [updateSettings]);

  // Load translations for a locale
  const loadTranslations = useCallback(async (localeCode: string): Promise<Translation> => {
    // In production, this would load from API or JSON files
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockTranslations[localeCode] || {});
      }, 300);
    });
  }, []);

  // Get supported locales
  const getSupportedLocales = useCallback((): Locale[] => {
    return supportedLocales;
  }, []);

  // Check if RTL locale
  const isRTL = useCallback((): boolean => {
    const locale = getCurrentLocale();
    return locale?.rtl || false;
  }, [getCurrentLocale]);

  return {
    // State
    settings,
    isLoading,
    supportedLocales: getSupportedLocales(),
    currentLocale: getCurrentLocale(),
    isRTL: isRTL(),
    
    // Actions
    updateSettings,
    changeLocale,
    loadTranslations,
    
    // Translation function
    t,
    
    // Formatting functions
    formatDate,
    formatTime,
    formatDateTime,
    formatNumber,
    formatCurrency,
    formatRelativeTime,
    
    // Utilities
    detectLocale,
    detectTimezone
  };
};

export default useLocalization;
