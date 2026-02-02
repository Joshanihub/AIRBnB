'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './useAuth';

export type LanguageCode = 'en' | 'es' | 'fr' | 'zh' | 'de' | 'ja';

interface TranslationContextType {
  t: (path: string, tokens?: Record<string, string | number>) => string;
  lang: LanguageCode;
  changeLanguage: (newLang: LanguageCode) => void;
  detectedLang: LanguageCode | null;
  showPrompt: boolean;
  confirmLanguage: () => void;
  dismissPrompt: () => void;
}

const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    trips: "Trips",
    profile: "Profile",
    host: "Host your home",
    search: "Search",
    sign_in: "Sign in",
    sign_out: "Sign out",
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
    mark_read: "Mark Read",
    download_invoice: "Download Invoice",
    download_receipt: "Download receipt",
    processing: "Processing...",
    back: "Back",
    upgrade: "Upgrade",
    close: "Close"
  },
  home: {
    hero: "Find stays that fit your plans — fast.",
    heroSubtitle: "Places guests love, managed with total control.",
    placeholder: "Where are you going? (city, neighborhood, or whole country)",
    empty: "No results found. Try different dates, fewer filters, or a nearby area.",
    experiencesTitle: "Experiences",
    experiencesSubtitle: "Activities curated by local experts."
  },
  discovery: {
    dates: "Dates",
    guests: "Guests",
    price: "Price",
    amenities: "Amenities",
    relevance: "Relevance",
    price_low_high: "Price: low to high",
    top_rated: "Top rated"
  },
  card: {
    entire_place: "Entire place",
    guests: "{guests} guests",
    bedrooms: "{bedrooms} bed",
    bathrooms: "{bathrooms} bath",
    per_night: "/night",
    off: "{percent}% off",
    superhost: "Superhost",
    superhost_hint: "Experienced host with top reviews",
    instant_book: "Instant Book",
    instant_book_hint: "Book instantly without waiting"
  },
  details: {
    about: "About this space",
    offers: "What this place offers",
    location: "Where you’ll be",
    availability: "Availability",
    available: "Available",
    booked: "Booked",
    limited: "Limited availability",
    reviews: "Guest reviews",
    reviews_count: "Guest reviews ({count})",
    rating_summary: "{avgRating} · {count} reviews",
    verified: "Verified stay",
    price_summary: "Price summary",
    house_rules: "House rules",
    prohibited: "Prohibited: {rules}",
    cancellation_teaser: "Full refund if canceled within 48 hours (if check-in ≥ 14 days). See full policy.",
    read_full_policy: "Read full policy"
  },
  booking: {
    choose_dates: "Choose dates",
    choose_dates_hint: "Select check-in and check-out",
    guest_details: "Guest details",
    guest_details_hint: "We’ll prefill this with your account info.",
    review: "Review your booking",
    secure_payment: "Secure payment",
    processing_payment: "Processing your payment — do not close this window.",
    success: "Booking confirmed. We’ve emailed your receipt.",
    failure: "Payment failed. Try again or choose another method.",
    try_again: "Try again",
    contact_support: "Contact support"
  },
  prompt: {
    detected: "We've detected your language as {langName}.",
    question: "Would you like to continue in {langName}?",
    keep: "Keep {langName}",
    switch: "Switch to English"
  },
  admin: {
    greeting: "Good morning, {adminName} — here’s today’s snapshot.",
    bookings_id: "Booking ID",
    guest: "Guest",
    dates: "Dates",
    status: "Status",
    amount: "Amount",
    actions: "Actions",
    reconcile: "Reconcile",
    mark_disputed: "Mark disputed",
    send_receipt: "Send receipt",
    confirm_action: "Are you sure you want to {action}? This action is recorded.",
    audit_log: "{actor} {action} {entity} @ {time}",
    overview: "Overview",
    performance: "Asset performance",
    insights: "Real-time insights"
  },
  sub: {
    smart_pricing_lock: "Smart pricing suggestions — Unlock with Pro",
    upgrade_cta: "Upgrade for smarter hosting",
    value_statement: "Automate pricing. Increase nights. Save time.",
    trial_cta: "Try Pro free for 14 days",
    downgrade_warning: "You’re about to lose {feature} — confirm downgrade."
  }
};

const es = {
  common: {
    stays: "Estancias",
    explore: "Explorar",
    bookings: "Reservas",
    trips: "Viajes",
    profile: "Perfil",
    host: "Anuncia tu casa",
    search: "Buscar",
    sign_in: "Iniciar sesión",
    sign_out: "Cerrar sesión",
    save: "Guardar",
    saved: "Guardado",
    removed: "Eliminado",
    confirm: "Confirmar",
    book: "Reservar",
    details: "Detalles",
    check: "Comprobar",
    confirm_pay: "Confirmar y pagar",
    message: "Mensaje",
    learn_more: "Saber más",
    edit: "Editar",
    cancel: "Cancelar",
    mark_read: "Marcar leído",
    download_invoice: "Descargar Factura",
    download_receipt: "Descargar recibo",
    processing: "Procesando...",
    back: "Volver",
    upgrade: "Mejorar",
    close: "Cerrar"
  },
  home: {
    hero: "Encuentra estancias que se ajusten a tus planes, rápido.",
    heroSubtitle: "Lugares que los huéspedes aman, gestionados con control total.",
    placeholder: "¿A dónde vas? (ciudad, barrio o país entero)",
    empty: "No se encontraron resultados. Prueba con otras fechas o filtros.",
    experiencesTitle: "Experiencias",
    experiencesSubtitle: "Actividades seleccionadas por expertos locales."
  },
  card: {
    entire_place: "Lugar entero",
    guests: "{guests} huéspedes",
    bedrooms: "{bedrooms} habitación",
    bathrooms: "{bathrooms} baño",
    per_night: "/noche",
    superhost: "Superanfitrión"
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
    host: "Accueillir des hôtes",
    search: "Rechercher",
    sign_in: "Se connecter",
    sign_out: "Se déconnecter",
    save: "Enregistrer",
    saved: "Enregistré",
    book: "Réserver",
    details: "Détails",
    confirm_pay: "Confirmer et payer",
    message: "Message",
    learn_more: "En savoir plus",
    back: "Retour",
    upgrade: "Mettre à niveau"
  },
  home: {
    hero: "Trouvez des séjours qui vous conviennent — rapidement.",
    heroSubtitle: "Des lieux aimés des voyageurs, gérés en toute confiance.",
    placeholder: "Où allez-vous ? (ville, quartier ou pays)"
  },
  prompt: {
    detected: "Nous avons détecté que vous parlez Français.",
    question: "Voulez-vous continuer en Français ?",
    keep: "Garder le Français",
    switch: "Passer à l'Anglais"
  }
};

const zh = {
  common: {
    stays: "住宿",
    explore: "探索",
    bookings: "预订",
    trips: "旅行",
    profile: "个人资料",
    host: "出租房源",
    search: "搜索",
    sign_in: "登录",
    sign_out: "登出",
    save: "保存",
    saved: "已保存",
    book: "预订",
    details: "详情",
    confirm_pay: "确认并支付",
    message: "消息",
    learn_more: "了解更多",
    back: "返回",
    upgrade: "升级"
  },
  home: {
    hero: "快速找到适合您计划的住宿。",
    heroSubtitle: "深受客人们喜爱的住所，全程掌控。",
    placeholder: "您想去哪里？（城市、街区或整个国家）"
  },
  prompt: {
    detected: "我们检测到您的语言是中文。",
    question: "您想继续使用中文吗？",
    keep: "保留中文",
    switch: "切换到英文"
  }
};

const translations: Record<LanguageCode, any> = { en, es, fr, zh, de: en, ja: en }; // Placeholder for de/ja

const langNames: Record<LanguageCode, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  zh: "中文",
  de: "Deutsch",
  ja: "日本語"
};

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lang, setLang] = useState<LanguageCode>('en');
  const [detectedLang, setDetectedLang] = useState<LanguageCode | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  // Initialize Language
  useEffect(() => {
    const savedLang = localStorage.getItem('bnb_lang') as LanguageCode;
    const confirmed = localStorage.getItem('bnb_lang_confirmed') === 'true';

    if (savedLang) {
      setLang(savedLang);
    } else if (user?.preferred_language) {
      setLang(user.preferred_language as LanguageCode);
    } else {
      // Auto-detection logic
      const browserLang = navigator.language.split('-')[0] as LanguageCode;
      const supportedLangs: LanguageCode[] = ['en', 'es', 'fr', 'zh', 'de', 'ja'];

      if (supportedLangs.includes(browserLang) && browserLang !== 'en') {
        setLang(browserLang);
        setDetectedLang(browserLang);
        if (!confirmed) setShowPrompt(true);
      }
    }
  }, [user]);

  const changeLanguage = useCallback((newLang: LanguageCode) => {
    setLang(newLang);
    localStorage.setItem('bnb_lang', newLang);
    setShowPrompt(false);
  }, []);

  const confirmLanguage = useCallback(() => {
    localStorage.setItem('bnb_lang_confirmed', 'true');
    setShowPrompt(false);
  }, []);

  const dismissPrompt = useCallback(() => {
    setLang('en');
    localStorage.setItem('bnb_lang', 'en');
    localStorage.setItem('bnb_lang_confirmed', 'true');
    setShowPrompt(false);
  }, []);

  const t = (path: string, tokens?: Record<string, string | number>) => {
    const keys = path.split('.');
    let result: any = translations[lang] || translations['en'];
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
      t,
      lang,
      changeLanguage,
      detectedLang,
      showPrompt,
      confirmLanguage,
      dismissPrompt
    }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};
