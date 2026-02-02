'use client';

import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

type Translations = typeof en;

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
    back: "Back"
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
  payment: {
    secure_header: "Secure payment — your data is protected",
    masking_hint: "Your card/MPesa details are never stored. Tokenized for security.",
    show_amount: "Show amount",
    hide_amount: "Hide amount",
    suspicious: "Suspicious activity detected — we’ve paused the payment. Contact support."
  },
  notif: {
    booking_confirmed: "Booking confirmed — {propertyName}, {dates}.",
    payment_received: "Payment received — {amount}.",
    new_message: "New message from {hostName}.",
    payout_sent: "Payout sent: {amount} to {method}.",
    all_read: "All notifications marked read."
  },
  chat: {
    placeholder: "Write a message to {hostName}...",
    first_contact: "Introduce yourself — arrival time, questions, or special requests.",
    attachment_hint: "Photos or documents (max 10 MB)",
    moderation: "Messages are monitored for safety."
  },
  reviews: {
    prompt: "How was your stay at {propertyName}? Rate your experience.",
    thanks: "Thanks — your rating helps future guests.",
    write: "Write a review"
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
  },
  errors: {
    404: "We can’t find that page. Try the home page or search for a listing.",
    500: "Something went wrong on our side. We’re on it.",
    retry: "Retry",
    auth_expired: "We need you to sign in again to continue. Your session expired.",
    email_invalid: "Enter a valid email (example@domain.com).",
    phone_invalid: "Enter your phone in international format (+254712345678).",
    password_invalid: "12+ characters, mixed case, number, and symbol.",
    helpful_guidance: "If this keeps happening, contact support at support@yourdomain.com and include this error ID: {id}."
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
    confirm: "Confirmar",
    book: "Reservar",
    details: "Detalles",
    check: "Comprobar",
    confirm_pay: "Confirmar y pagar",
    message: "Mensaje",
    learn_more: "Saber más",
    edit: "Editar",
    cancel: "Cancelar",
    back: "Volver"
  },
  home: {
    hero: "Encuentra estancias que se ajusten a tus planes, rápido.",
    heroSubtitle: "Lugares que los huéspedes aman, gestionados con control total.",
    placeholder: "¿A dónde vas? (ciudad, barrio o país entero)"
  },
  discovery: {
    dates: "Fechas",
    guests: "Huéspedes",
    price: "Precio",
    amenities: "Servicios"
  },
  errors: {
    404: "No podemos encontrar esa página. Prueba la página de inicio o busca un alojamiento.",
    500: "Algo salió mal por nuestra parte. Estamos en ello."
  }
};

const translations: Record<string, Translations> = { en, es };

export const useTranslation = () => {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const savedLang = typeof window !== 'undefined' ? localStorage.getItem('bnb_lang') : null;
    if (savedLang) {
      setLang(savedLang);
    } else if (user?.preferred_language) {
        setLang(user.preferred_language);
    }
  }, [user]);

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

  const changeLanguage = (newLang: string) => {
    setLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bnb_lang', newLang);
    }
  };

  return { t, lang, changeLanguage };
};
