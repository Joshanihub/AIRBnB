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
    checkIn: "Check In",
    guests: "Guests",
    sign_in: "Sign In",
    sign_out: "Sign Out",
  },
  onboarding: {
    welcome: "Discover Luxury Stays",
    welcomeDesc: "Hand-picked coastal retreats designed for your comfort and privacy.",
    explore: "Real-time Exploration",
    exploreDesc: "Find properties near you or browse our curated collections globally.",
    book: "Seamless Booking",
    bookDesc: "Secure your perfect stay with instant confirmation and easy payments.",
    next: "Next",
    skip: "Skip",
    start: "Get Started"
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
  },
  onboarding: {
    welcome: "Descubre Estancias de Lujo",
    welcomeDesc: "Retiros costeros seleccionados a mano diseñados para tu comodidad.",
    explore: "Exploración en Tiempo Real",
    exploreDesc: "Encuentra propiedades cerca de ti o explora nuestras colecciones.",
    book: "Reserva sin Problemas",
    bookDesc: "Asegura tu estancia perfecta con confirmación instantánea.",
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
