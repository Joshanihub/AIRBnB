'use client';

import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

type Translations = typeof en;

const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    profile: "Profile",
    host: "Host your home",
    search: "Search destinations",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests",
    sign_in: "Sign in",
    sign_out: "Sign out",
    save: "Save changes",
    confirm: "Confirm booking",
    continue: "Continue booking",
    view_details: "View details",
    manage: "Manage property"
  },
  home: {
    heroTitle: "Find your next stay",
    heroSubtitle: "Places guests love, managed with total control.",
    exploreBtn: "Browse stays",
    experiencesTitle: "Experiences",
    experiencesSubtitle: "Activities curated by local experts."
  },
  details: {
    about: "About this stay",
    offers: "What this place offers",
    location: "Where you’ll be",
    availability: "Availability",
    reviews: "Guest reviews",
    verified: "Verified stay"
  },
  booking: {
    review: "Review your booking",
    available: "Your dates are available",
    confirm_pay: "Confirm and pay",
    cancellation: "Flexible cancellation available",
    secure: "Secure payment"
  },
  admin: {
    overview: "Overview",
    performance: "Asset performance",
    insights: "Real-time insights",
    decide: "Decide faster",
    dormant: "Users who haven't booked recently"
  },
  security: {
    integrity: "Account integrity",
    control: "You’re in control",
    payments: "Your payments are secure",
    access: "Verified access only"
  },
  notifications: {
    confirmed: "Your booking is confirmed",
    payment: "Payment received",
    stay_alert: "Your stay is coming up",
    new_res: "New reservation received"
  },
  errors: {
    notFound: "That page isn’t available yet. We’re fixing it.",
    unauthorized: "Please sign in to continue."
  }
};

const es = {
  common: {
    stays: "Estancias",
    explore: "Explorar",
    bookings: "Reservas",
    profile: "Perfil",
    host: "Anuncia tu casa",
    search: "Buscar destinos",
    checkIn: "Llegada",
    checkOut: "Salida",
    guests: "Huéspedes",
    sign_in: "Iniciar sesión",
    sign_out: "Cerrar sesión",
    save: "Guardar cambios",
    confirm: "Confirmar reserva",
    continue: "Continuar reserva",
    view_details: "Ver detalles",
    manage: "Gestionar propiedad"
  },
  home: {
    heroTitle: "Encuentra tu próxima estancia",
    heroSubtitle: "Lugares que los huéspedes aman.",
    exploreBtn: "Explorar estancias"
  }
};

const translations: Record<string, Translations> = { en, es };

export const useTranslation = () => {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('bnb_lang');
    if (savedLang) {
      setLang(savedLang);
    } else if (user?.preferred_language) {
        setLang(user.preferred_language);
    }
  }, [user]);

  const t = (path: string) => {
    const keys = path.split('.');
    let result: any = translations[lang] || translations['en'];
    for (const key of keys) {
      result = result?.[key];
    }
    return result || path;
  };

  const changeLanguage = (newLang: string) => {
    setLang(newLang);
    localStorage.setItem('bnb_lang', newLang);
  };

  return { t, lang, changeLanguage };
};
