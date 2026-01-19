'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';

type Translations = typeof en;

const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    profile: "Profile",
    host: "Host a Stay",
    search: "Search coastal stays...",
    checkIn: "Check In",
    checkOut: "Check Out",
    guests: "Guests",
    sign_in: "Sign In",
    sign_out: "Sign Out",
  },
  home: {
    heroTitle: "Escape to Coastal Luxury",
    heroSubtitle: "Hand-picked retreats designed for the modern traveler.",
    exploreBtn: "Explore Stays",
  }
};

const es = {
  common: {
    stays: "Alojamientos",
    explore: "Explorar",
    bookings: "Reservas",
    profile: "Perfil",
    host: "Anuncia tu estancia",
    search: "Buscar estancias...",
    checkIn: "Entrada",
    checkOut: "Salida",
    guests: "Huéspedes",
    sign_in: "Iniciar sesión",
    sign_out: "Cerrar sesión",
  },
  home: {
    heroTitle: "Escapa al Lujo Costero",
    heroSubtitle: "Retiros seleccionados a mano diseñados para el viajero moderno.",
    exploreBtn: "Explorar Estancias",
  }
};

const translations: Record<string, Translations> = { en, es };

export const useTranslation = () => {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');

  useEffect(() => {
    // 1. Check persistent storage
    const savedLang = localStorage.getItem('bnb_lang');
    if (savedLang) {
      setLang(savedLang);
    } else if (user?.payout_preference === 'es') { // Simulating user preference sync
        setLang('es');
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
    // In a real app, we'd sync this to the backend API here
  };

  return { t, lang, changeLanguage };
};
