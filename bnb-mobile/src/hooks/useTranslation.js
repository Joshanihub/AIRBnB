import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './useAuth';

const en = {
  common: {
    stays: "Stays",
    explore: "Explore",
    bookings: "Bookings",
    profile: "Profile",
    host: "Host",
    search: "Search coastal stays...",
    checkIn: "Check-in",
    guests: "Guests",
    sign_in: "Sign In",
    sign_out: "Sign Out",
    save: "Save changes",
    confirm: "Confirm booking",
    continue: "Continue booking",
    view_details: "View details",
    manage: "Manage property"
  },
  home: {
    heroTitle: "Effortless stays.\nTotal control.",
    heroSubtitle: "Modern stays. Smarter management.",
    exploreBtn: "Explore Stays",
  },
  onboarding: {
    welcome: "Booking made simple.",
    welcomeDesc: "Everything you need, right where you expect it.",
    explore: "No guesswork. Just clarity.",
    exploreDesc: "Find properties near you or browse our curated collections globally.",
    book: "You’re welcome here.",
    bookDesc: "Comfort starts with confidence. Secure your perfect stay instantly.",
    next: "Next",
    skip: "Skip",
    start: "Get Started"
  },
  security: {
    title: "You’re in control.",
    payments: "Your payments are secure.",
    access: "Verified access only."
  },
  admin: {
    dashboard: "See it all. Decide faster.",
    insights: "Real-time insights, real-world decisions.",
    manage: "Manage smarter, not harder."
  }
};

const es = {
  common: {
    stays: "Estancias",
    explore: "Explorar",
    bookings: "Reservas",
    profile: "Perfil",
    host: "Anfitrión",
    search: "Busca estancias costeras...",
    checkIn: "Entrada",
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
    heroTitle: "Estancias sin esfuerzo.\nControl total.",
    heroSubtitle: "Estancias modernas. Gestión más inteligente.",
    exploreBtn: "Explorar Estancias",
  },
  onboarding: {
    welcome: "Reservas simplificadas.",
    welcomeDesc: "Todo lo que necesitas, justo donde lo esperas.",
    explore: "Sin adivinanzas. Solo claridad.",
    exploreDesc: "Encuentra propiedades cerca de ti o explora nuestras colecciones.",
    book: "Eres bienvenido aquí.",
    bookDesc: "La comodidad comienza con la confianza. Asegura tu estancia perfecta.",
    next: "Siguiente",
    skip: "Saltar",
    start: "Comenzar"
  }
};

const translations = { en, es };

export const useTranslation = () => {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const loadLang = async () => {
      const saved = await AsyncStorage.getItem('bnb_lang');
      if (saved) setLang(saved);
    };
    loadLang();
  }, []);

  const t = (path) => {
    const keys = path.split('.');
    let result = translations[lang] || translations['en'];
    for (const key of keys) {
      result = result?.[key];
    }
    return result || path;
  };

  const changeLanguage = async (newLang) => {
    setLang(newLang);
    await AsyncStorage.setItem('bnb_lang', newLang);
  };

  return { t, lang, changeLanguage };
};
