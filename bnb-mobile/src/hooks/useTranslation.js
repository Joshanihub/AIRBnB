import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './useAuth';
import * as Localization from 'expo-localization';

const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    trips: "Trips",
    profile: "Profile",
    host: "Host",
    search: "Search destinations...",
    checkIn: "Check-in",
    guests: "Guests",
    sign_in: "Sign In",
    sign_out: "Sign Out",
    save: "Save",
    saved: "Saved",
    removed: "Removed",
    confirm: "Confirm",
    book: "Book",
    details: "Details",
    check: "Check",
    confirm_pay: "Confirm & Pay",
    message: "Message",
    learn_more: "Learn More",
    edit: "Edit",
    cancel: "Cancel",
    processing: "Processing...",
    back: "Back",
    upgrade: "Upgrade",
    close: "Close"
  },
  home: {
    heroTitle: "Effortless stays.\nTotal control.",
    heroSubtitle: "Modern stays. Smarter management.",
    exploreBtn: "Explore Stays",
    placeholder: "Where are you going?",
    empty: "No results found. Try adjusting filters.",
  },
  prompt: {
    detected: "We've detected your language as {langName}.",
    question: "Would you like to continue in {langName}?",
    keep: "Keep {langName}",
    switch: "Switch to English"
  },
  addons: {
    insurance: "Premium Insurance",
    insurance_desc: "Extra liability coverage. $1.5/booking.",
    boost: "Spotlight Boost",
    purchase: "Purchase",
    activate: "Activate"
  }
};

const es = {
  common: {
    stays: "Estancias",
    explore: "Explorar",
    bookings: "Reservas",
    trips: "Viajes",
    profile: "Perfil",
    host: "Anfitrión",
    search: "Buscar destinos...",
    checkIn: "Entrada",
    guests: "Huéspedes",
    sign_in: "Iniciar sesión",
    sign_out: "Cerrar sesión",
    save: "Guardar",
    saved: "Guardado",
    removed: "Eliminado",
    confirm: "Confirmar",
    book: "Reservar",
    details: "Detalles",
    confirm_pay: "Confirmar y pagar",
    message: "Mensaje",
    learn_more: "Saber más",
    back: "Volver",
    upgrade: "Mejorar"
  },
  home: {
    heroTitle: "Estancias sin esfuerzo.\nControl total.",
    heroSubtitle: "Estancias modernas. Gestión más inteligente.",
    exploreBtn: "Explorar Estancias",
    placeholder: "¿A dónde vas?",
    empty: "Sin resultados. Intenta ajustar los filtros.",
  },
  prompt: {
    detected: "Hemos detectado tu idioma como Español.",
    question: "¿Quieres continuar en Español?",
    keep: "Mantener Español",
    switch: "Cambiar a Inglés"
  }
};

const fr = {
  common: {
    stays: "Séjours",
    explore: "Explorer",
    bookings: "Réservations",
    trips: "Voyages",
    profile: "Profil",
    host: "Hôte",
    search: "Rechercher...",
    book: "Réserver",
    details: "Détails",
    confirm_pay: "Confirmer et payer",
    upgrade: "Mettre à niveau"
  },
  home: {
    heroTitle: "Séjours sans effort.\nContrôle total.",
    heroSubtitle: "Hébergement moderne. Gestion intelligente."
  },
  prompt: {
    detected: "Nous avons détecté que vous parlez Français.",
    question: "Voulez-vous continuer en Français ?",
    keep: "Garder le Français",
    switch: "Passer à l'Anglais"
  }
};

const translations = { en, es, fr };

const langNames = {
  en: "English",
  es: "Español",
  fr: "Français",
  zh: "中文",
  de: "Deutsch",
  ja: "日本語"
};

const exchangeRates = {
  'USD': 1.0,
  'EUR': 0.92,
  'KES': 130.0,
  'JPY': 150.0,
  'GBP': 0.79,
  'CNY': 7.2
};

const currencySymbols = {
  'USD': '$', 'EUR': '€', 'KES': 'KSh', 'JPY': '¥', 'GBP': '£', 'CNY': '¥'
};

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');
  const [currency, setCurrency] = useState('USD');
  const [detectedLang, setDetectedLang] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      const savedLang = await AsyncStorage.getItem('bnb_lang');
      const savedCurrency = await AsyncStorage.getItem('bnb_currency');
      const confirmed = await AsyncStorage.getItem('bnb_lang_confirmed') === 'true';

      if (savedLang) setLang(savedLang);
      else if (user?.preferred_language) setLang(user.preferred_language);
      else {
        // Detect from device
        const deviceLocale = Localization.locale.split('-')[0];
        const supported = ['en', 'es', 'fr'];
        if (supported.includes(deviceLocale) && deviceLocale !== 'en') {
          setLang(deviceLocale);
          setDetectedLang(deviceLocale);
          if (!confirmed) setShowPrompt(true);
        }
      }

      if (savedCurrency) setCurrency(savedCurrency);
      else if (user?.preferred_currency) setCurrency(user.preferred_currency);
    };
    initialize();
  }, [user]);

  const changeLanguage = useCallback(async (newLang) => {
    setLang(newLang);
    await AsyncStorage.setItem('bnb_lang', newLang);
    setShowPrompt(false);
  }, []);

  const changeCurrency = useCallback(async (newCurrency) => {
    setCurrency(newCurrency);
    await AsyncStorage.setItem('bnb_currency', newCurrency);
  }, []);

  const formatPrice = useCallback((amount, fromCurrency = 'USD') => {
    const fromRate = exchangeRates[fromCurrency] || 1.0;
    const toRate = exchangeRates[currency] || 1.0;
    const converted = (amount / fromRate) * toRate;
    return `${currencySymbols[currency]}${converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }, [currency]);

  const confirmLanguage = useCallback(async () => {
    await AsyncStorage.setItem('bnb_lang_confirmed', 'true');
    setShowPrompt(false);
  }, []);

  const dismissPrompt = useCallback(async () => {
    setLang('en');
    await AsyncStorage.setItem('bnb_lang', 'en');
    await AsyncStorage.setItem('bnb_lang_confirmed', 'true');
    setShowPrompt(false);
  }, []);

  const t = (path, tokens) => {
    const keys = path.split('.');
    let result = translations[lang] || translations['en'];
    for (const key of keys) {
      result = result?.[key];
    }
    let text = result || path;
    if (tokens) {
      Object.entries(tokens).forEach(([key, value]) => {
        text = text.replace(`{${key}}`, String(value));
      });
    }
    return text;
  };

  return (
    <TranslationContext.Provider value={{
      t, lang, changeLanguage, currency, changeCurrency, formatPrice,
      detectedLang, showPrompt, confirmLanguage, dismissPrompt
    }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) throw new Error('useTranslation must be used within TranslationProvider');
  return context;
};
