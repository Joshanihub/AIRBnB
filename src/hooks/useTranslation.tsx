'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './useAuth';

export type LanguageCode = 'en' | 'es' | 'fr' | 'zh' | 'de' | 'ja';
export type CurrencyCode = 'USD' | 'EUR' | 'KES' | 'JPY' | 'GBP' | 'CNY';

export interface TranslationContextType {
  t: (path: string, tokens?: Record<string, string | number>) => string;
  lang: LanguageCode;
  changeLanguage: (newLang: LanguageCode) => void;
  currency: CurrencyCode;
  changeCurrency: (newCurrency: CurrencyCode) => void;
  formatPrice: (amount: number, fromCurrency?: string) => string;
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
    close: "Close",
    no_preview_image: "No Preview Image",
    ai_insight: "AI Insight",
    spotlight: "Spotlight",
    main_view: "main view"
  },
  home: {
    hero: "Find stays that fit your plans — fast.",
    heroSubtitle: "Places guests love, managed with total control.",
    placeholder: "Where are you going? (city, neighborhood, or whole country)",
    empty: "No results found. Try different dates, fewer filters, or a nearby area.",
    experiencesTitle: "Experiences",
    experiencesSubtitle: "Activities curated by local experts."
  },
  footer: {
    platform: "Platform",
    global_discovery: "Global Discovery",
    curated_experiences: "Curated Experiences",
    smart_intelligence: "Smart Stay Intelligence™",
    business_stays: "Business Stays",
    eco_friendly: "Eco-Friendly Homes",
    hosting_solutions: "Hosting Solutions",
    why_host: "Why Host with us?",
    smart_pricing: "Smart Pricing AI",
    asset_mgmt: "Asset Management",
    safety_hub: "Host Safety Hub",
    community: "Community & Forums",
    company: "Company",
    vision: "Our Vision",
    sustainability: "Sustainability",
    trust_safety: "Trust & Safety",
    careers: "Careers",
    press: "Press Kit",
    support_legal: "Support & Legal",
    help_center: "Help Center 24/7",
    cancellation: "Cancellation Policy",
    privacy: "Privacy Control",
    accessibility: "Accessibility",
    status: "Status Page"
  },
  prompt: {
    detected: "We've detected your language as {langName}.",
    question: "Would you like to continue in {langName}?",
    keep: "Keep {langName}",
    switch: "Switch to English"
  },
  addons: {
    team_expansion: "Team Expansion",
    team_desc: "Add up to 10 additional managers to your assets. $5/seat/mo.",
    insurance: "Premium Insurance",
    insurance_desc: "Extra liability coverage for high-end properties. $1.5/booking.",
    boost: "Spotlight Boost",
    boost_desc: "Keep your listing in top 5 search results. $10/week.",
    purchase: "Purchase Add-on",
    activate: "Activate Flow",
    purchase_boost: "Purchase Boost"
  },
  login: {
    manager_login: "Manager Login",
    sign_in_to_continue: "Sign in to continue",
    management_mode: "Management Mode",
    continue_as: "Continue as {name}",
    use_another_account: "Use another account",
    loading_google_signin: "Loading Google Sign-In...",
    phone_number: "Phone number",
    get_code: "Get Code",
    verify_and_sign_in: "Verify & Sign In",
    change_phone_number: "Change phone number",
    email_address: "Email Address",
    password: "Password",
    access_account: "Access Account",
    switch_to_guest_login: "Switch to Guest Login",
    are_you_property_manager: "Are you a Property Manager?",
    dont_have_account: "Don't have an account?",
    sign_up: "Sign up"
  },
  register: {
    join_airbnb: "Join AIRBnb",
    start_journey: "Start your journey into premium comfort.",
    master_registration_access: "Master Registration Access Enabled",
    guest: "Guest",
    manager: "Manager",
    first_name: "First Name",
    last_name: "Last Name",
    business_name: "Business Name",
    create_account: "Create Account",
    already_member: "Already a member?",
    sign_in: "Sign in"
  },
  alerts: {
    no_active_alerts: "No active alerts.",
    check_back_later: "Check back later.",
    notifications: "Notifications"
  },
  onboarding: {
    explorer: "Explorer",
    trust_score: "Trust Score",
    identity_strength: "Identity Strength",
    loyalty: "Loyalty",
    stays: "Stays",
    trust_badges: "Trust Badges",
    new_traveler: "New Traveler",
    global_profile: "Global Profile",
    adaptive_preferences: "Adaptive account preferences",
    full_name: "Full Name",
    preferred_language: "Preferred Language",
    native_currency: "Native Currency",
    data_privacy_control: "Data & Privacy Control",
    export_data_desc: "Export your data or request account deletion per GDPR/CCPA.",
    your_stays: "Your Stays",
    global_portfolio: "Global Hospitality Portfolio",
    loyalty_points: "Loyalty Points",
    global_trust: "Global Trust",
    no_journeys: "No journeys planned yet",
    start_experience: "Start your global experience today.",
    unlock_experiences: "Unlock global experiences"
  },
  landing: {
    tagline: "The global hospitality operating system.",
    subtitle: "We bridge the gap between high-end stays and intelligent, trust-first automation for hosts and travelers worldwide.",
    connect_community: "Connect with our community",
    join_movement: "Join the global movement",
    stay_smart: "Stay smart.",
    travel_purpose: "Travel with purpose.",
    subscribe_alerts: "Subscribe to Smart Stay Intelligence™ alerts and get first access to exclusive global listings and travel insights.",
    enter_email: "Enter your email for insights...",
    subscribe: "Subscribe",
    zero_spam: "Zero spam. Only world-class experiences. Unsubscribe anytime.",
    pricing: "Pricing"
  },
  location: {
    set_home_address: "Set your home address to find places near you",
    enter_location: "Enter your location...",
    enter_manually: "Enter your location manually:",
    location_example: "e.g., New York, London, Nairobi...",
    use_location: "Use this location",
    popular_locations: "Popular locations:",
    continue_without: "Continue without address",
    set_home: "Set home address",
    maybe_later: "Maybe later",
    location_used: "Your location is used to show nearby properties",
    change_location: "Change Location",
    set_location: "Set Location",
    near_you: "Near You",
    view_all: "View All",
    properties_in: "Properties in {city}",
    km_away: "{distance} km away",
    activity: "Activity"
  },
  categories: {
    beach_relaxation: "Beach & Relaxation",
    adventure_sports: "Adventure & Sports",
    cultural_experiences: "Cultural Experiences",
    wildlife_safari: "Wildlife & Safari",
    luxury_comfort: "Luxury & Comfort",
    family_friendly: "Family Friendly",
    romantic_getaway: "Romantic Getaway",
    business_travel: "Business Travel"
  },
  view: {
    list: "List",
    map: "Map"
  },
  guest_access: {
    sign_in_continue: "Sign in to continue",
    login_or: "login.or"
  },
  pricing: {
    choose_plan: "Choose a plan that fits your growth. Manage bookings, analytics, and smart hosting features.",
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
    most_powerful: "Most Powerful",
    monthly: "/ monthly",
    properties_limit: "Properties Limit",
    properties_limit_desc: "Maximum number of properties allowed",
    bookings_per_month: "Bookings per Month",
    bookings_per_month_desc: "Maximum bookings per month",
    bookings_limit: "Bookings Limit",
    bookings_limit_desc: "Maximum number of bookings per month",
    team_members: "Team Members",
    team_members_desc: "Number of team members allowed",
    ai_dynamic_pricing: "AI Dynamic Pricing",
    ai_dynamic_pricing_desc: "AI-powered dynamic pricing optimization",
    analytics_dashboard: "Analytics Dashboard",
    analytics_dashboard_desc: "Advanced analytics and reporting",
    priority_support: "Priority Support",
    priority_support_desc: "24/7 priority customer support",
    api_access: "API Access",
    api_access_desc: "API access for integrations",
    advanced_analytics: "Advanced Analytics",
    advanced_analytics_desc: "Detailed analytics and insights",
    custom_branding: "Custom Branding",
    custom_branding_desc: "Custom branding options",
    featured_listings: "Featured Listings",
    featured_listings_desc: "Priority placement in search results",
    ai_concierge: "AI Concierge",
    ai_concierge_desc: "AI-powered guest communication",
    need_more_power: "Need more power?",
    saas_addons: "SaaS Add-ons",
    team_expansion_addon: "Team Expansion",
    team_expansion_desc: "Add 5 additional team members",
    premium_insurance: "Premium Insurance",
    premium_insurance_desc: "Comprehensive property and liability insurance",
    spotlight_boost: "Spotlight Boost",
    spotlight_boost_desc: "7-day featured placement in search results"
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
  footer: {
    platform: "Plataforma",
    global_discovery: "Descubrimiento Global",
    curated_experiences: "Experiencias Curadas",
    smart_intelligence: "Inteligencia de Estancia™",
    business_stays: "Estancias de Negocios",
    eco_friendly: "Hogares Ecológicos",
    hosting_solutions: "Soluciones de Hospedaje",
    why_host: "¿Por qué hospedar con nosotros?",
    smart_pricing: "IA de Precios",
    asset_mgmt: "Gestión de Activos",
    safety_hub: "Centro de Seguridad",
    community: "Comunidad y Foros",
    company: "Empresa",
    vision: "Nuestra Visión",
    sustainability: "Sostenibilidad",
    trust_safety: "Confianza y Seguridad",
    careers: "Carreras",
    press: "Kit de Prensa",
    support_legal: "Soporte y Legal",
    help_center: "Centro de Ayuda 24/7",
    cancellation: "Política de Cancelación",
    privacy: "Control de Privacidad",
    accessibility: "Accesibilidad",
    status: "Estado del Sistema"
  },
  prompt: {
    detected: "Hemos detectado tu idioma como Español.",
    question: "¿Quieres continuar en Español?",
    keep: "Mantener Español",
    switch: "Cambiar a Inglés"
  },
  addons: {
    team_expansion: "Expansión de Equipo",
    team_desc: "Añade hasta 10 gestores adicionales a tus activos. $5/puesto/mes.",
    insurance: "Seguro Premium",
    insurance_desc: "Cobertura de responsabilidad extra para propiedades de alta gama. $1.5/reserva.",
    boost: "Impulso Spotlight",
    boost_desc: "Mantén tu anuncio en los 5 mejores resultados de búsqueda. $10/semana.",
    purchase: "Comprar Complemento",
    activate: "Activar Flujo",
    purchase_boost: "Comprar Impulso"
  },
  alerts: {
    no_active_alerts: "Sin alertas activas.",
    check_back_later: "Vuelve más tarde.",
    notifications: "Notificaciones"
  },
  onboarding: {
    explorer: "Explorador",
    trust_score: "Puntuación de Confianza",
    identity_strength: "Fuerza de Identidad",
    loyalty: "Lealtad",
    stays: "Estancias",
    trust_badges: "Insignias de Confianza",
    new_traveler: "Nuevo Viajero",
    global_profile: "Perfil Global",
    adaptive_preferences: "Preferencias de cuenta adaptativas",
    full_name: "Nombre Completo",
    preferred_language: "Idioma Preferido",
    native_currency: "Moneda Nativa",
    data_privacy_control: "Control de Datos y Privacidad",
    export_data_desc: "Exporta tus datos o solicita la eliminación de tu cuenta según GDPR/CCPA.",
    your_stays: "Tus Estancias",
    global_portfolio: "Portafolio de Hospitalidad Global",
    loyalty_points: "Puntos de Lealtad",
    global_trust: "Confianza Global",
    no_journeys: "No hay viajes planeados aún",
    start_experience: "Comienza tu experiencia global hoy.",
    unlock_experiences: "Desbloquea experiencias globales"
  },
  landing: {
    tagline: "El sistema operativo de hospitalidad global.",
    subtitle: "Conectamos la brecha entre estancias de alta gama y automatización inteligente y basada en la confianza para anfitriones y viajeros de todo el mundo.",
    connect_community: "Conecta con nuestra comunidad",
    join_movement: "Únete al movimiento global",
    stay_smart: "Viaja inteligente.",
    travel_purpose: "Viaja con propósito.",
    subscribe_alerts: "Suscríbete a las alertas de Smart Stay Intelligence™ y obtén acceso primero a listados exclusivos globales e ideas de viaje.",
    enter_email: "Ingresa tu email para ideas...",
    subscribe: "Suscribirse",
    zero_spam: "Cero spam. Solo experiencias de clase mundial. Cancela en cualquier momento.",
    pricing: "Precios"
  },
  location: {
    set_home_address: "Establece tu dirección de casa para encontrar lugares cerca de ti",
    enter_location: "Ingresa tu ubicación...",
    enter_manually: "Ingresa tu ubicación manualmente:",
    location_example: "ej., Nueva York, Londres, Nairobi...",
    use_location: "Usar esta ubicación",
    popular_locations: "Ubicaciones populares:",
    continue_without: "Continuar sin dirección",
    set_home: "Establecer dirección de casa",
    maybe_later: "Quizás más tarde",
    location_used: "Tu ubicación se usa para mostrar propiedades cercanas"
  },
  categories: {
    beach_relaxation: "Playa y Relajación",
    adventure_sports: "Aventura y Deportes",
    cultural_experiences: "Experiencias Culturales",
    wildlife_safari: "Vida Silvestre y Safari",
    luxury_comfort: "Lujo y Comodidad",
    family_friendly: "Familiar",
    romantic_getaway: "Escapada Romántica",
    business_travel: "Viajes de Negocios"
  },
  view: {
    list: "Lista",
    map: "Mapa"
  },
  guest_access: {
    sign_in_continue: "Inicia sesión para continuar",
    login_or: "o"
  },
  pricing: {
    choose_plan: "Elige un plan que se ajuste a tu crecimiento. Gestiona reservas, análisis y características inteligentes de hosting.",
    starter: "Inicial",
    professional: "Profesional",
    enterprise: "Empresarial",
    most_powerful: "Más Poderoso",
    monthly: "/ mensual",
    properties_limit: "Límite de Propiedades",
    properties_limit_desc: "Número máximo de propiedades permitidas",
    bookings_per_month: "Reservas por Mes",
    bookings_per_month_desc: "Reservas máximas por mes",
    bookings_limit: "Límite de Reservas",
    bookings_limit_desc: "Número máximo de reservas por mes",
    team_members: "Miembros del Equipo",
    team_members_desc: "Número de miembros del equipo permitidos",
    ai_dynamic_pricing: "Precios Dinámicos IA",
    ai_dynamic_pricing_desc: "Optimización de precios dinámicos con IA",
    analytics_dashboard: "Panel de Análisis",
    analytics_dashboard_desc: "Análisis avanzados e informes",
    priority_support: "Soporte Prioritario",
    priority_support_desc: "Soporte al cliente prioritario 24/7",
    api_access: "Acceso API",
    api_access_desc: "Acceso API para integraciones",
    advanced_analytics: "Análisis Avanzados",
    advanced_analytics_desc: "Análisis detallados e ideas",
    custom_branding: "Marca Personalizada",
    custom_branding_desc: "Opciones de marca personalizada",
    featured_listings: "Listados Destacados",
    featured_listings_desc: "Ubicación prioritaria en resultados de búsqueda",
    ai_concierge: "Conserje IA",
    ai_concierge_desc: "Comunicación con huéspedes con IA",
    need_more_power: "¿Necesitas más poder?",
    saas_addons: "Complementos SaaS",
    team_expansion_addon: "Expansión de Equipo",
    team_expansion_desc: "Añade 5 miembros adicionales al equipo",
    premium_insurance: "Seguro Premium",
    premium_insurance_desc: "Seguro integral de propiedad y responsabilidad",
    spotlight_boost: "Impulso Spotlight",
    spotlight_boost_desc: "Colocación destacada por 7 días en resultados de búsqueda"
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
    removed: "Supprimé",
    confirm: "Confirmer",
    book: "Réserver",
    details: "Détails",
    check: "Vérifier",
    confirm_pay: "Confirmer et payer",
    message: "Message",
    learn_more: "En savoir plus",
    edit: "Modifier",
    cancel: "Annuler",
    mark_read: "Marquer comme lu",
    download_invoice: "Télécharger la facture",
    download_receipt: "Télécharger le reçu",
    processing: "Traitement...",
    back: "Retour",
    upgrade: "Mettre à niveau",
    close: "Fermer"
  },
  home: {
    hero: "Trouvez des séjours qui vous conviennent — rapidement.",
    heroSubtitle: "Des lieux aimés des voyageurs, gérés en toute confiance.",
    placeholder: "Où allez-vous ? (ville, quartier ou pays)",
    empty: "Aucun résultat trouvé. Essayez d'autres dates ou filtres.",
    experiencesTitle: "Expériences",
    experiencesSubtitle: "Activités sélectionnées par des experts locaux."
  },
  footer: {
    platform: "Plateforme",
    global_discovery: "Découverte Globale",
    curated_experiences: "Expériences Curieuses",
    smart_intelligence: "Intelligence de Séjour™",
    business_stays: "Séjours d'Affaires",
    eco_friendly: "Maisons Écologiques",
    hosting_solutions: "Solutions d'Hébergement",
    why_host: "Pourquoi Devenir Hôte ?",
    smart_pricing: "IA de Tarification",
    asset_mgmt: "Gestion des Actifs",
    safety_hub: "Sécurité des Hôtes",
    community: "Communauté & Forums",
    company: "Entreprise",
    vision: "Notre Vision",
    sustainability: "Durabilité",
    trust_safety: "Confiance & Sécurité",
    careers: "Carrières",
    press: "Kit Presse",
    support_legal: "Support & Légal",
    help_center: "Centre d'Aide 24/7",
    cancellation: "Politique d'Annulation",
    privacy: "Confidentialité",
    accessibility: "Accessibilité",
    status: "État du Système"
  },
  prompt: {
    detected: "Nous avons détecté que vous parlez Français.",
    question: "Voulez-vous continuer en Français ?",
    keep: "Garder le Français",
    switch: "Passer à l'Anglais"
  },
  addons: {
    team_expansion: "Expansion de l'équipe",
    team_desc: "Ajoutez jusqu'à 10 gestionnaires supplémentaires. 5 $/siège/mois.",
    insurance: "Assurance Premium",
    insurance_desc: "Couverture de responsabilité supplémentaire. 1,5 $/réservation.",
    boost: "Boost Spotlight",
    boost_desc: "Gardez votre annonce dans le top 5. 10 $/semaine.",
    purchase: "Acheter un module",
    activate: "Activer le flux",
    purchase_boost: "Acheter le boost"
  },
  alerts: {
    no_active_alerts: "Aucune alerte active.",
    check_back_later: "Revenez plus tard.",
    notifications: "Notifications"
  },
  onboarding: {
    explorer: "Explorateur",
    trust_score: "Score de Confiance",
    identity_strength: "Force d'Identité",
    loyalty: "Fidélité",
    stays: "Séjours",
    trust_badges: "Badges de Confiance",
    new_traveler: "Nouveau Voyageur",
    global_profile: "Profil Global",
    adaptive_preferences: "Préférences de compte adaptatives",
    full_name: "Nom Complet",
    preferred_language: "Langue Préférée",
    native_currency: "Devise Native",
    data_privacy_control: "Contrôle des Données et Confidentialité",
    export_data_desc: "Exportez vos données ou demandez la suppression de votre compte selon RGPD/CCPA.",
    your_stays: "Vos Séjours",
    global_portfolio: "Portefeuille d'Hospitalité Global",
    loyalty_points: "Points de Fidélité",
    global_trust: "Confiance Globale",
    no_journeys: "Aucun voyage prévu",
    start_experience: "Commencez votre expérience globale aujourd'hui.",
    unlock_experiences: "Débloquez des expériences globales"
  },
  landing: {
    tagline: "Le système d'exploitation de l'hospitalité globale.",
    subtitle: "Nous comblons le fossé entre les séjours haut de gamme et l'automatisation intelligente et basée sur la confiance pour les hôtes et voyageurs du monde entier.",
    connect_community: "Connectez-vous à notre communauté",
    join_movement: "Rejoignez le mouvement global",
    stay_smart: "Voyagez intelligemment.",
    travel_purpose: "Voyagez avec un but.",
    subscribe_alerts: "Abonnez-vous aux alertes Smart Stay Intelligence™ et obtenez un accès prioritaire aux listés exclusifs globaux et aux idées de voyage.",
    enter_email: "Entrez votre email pour des idées...",
    subscribe: "S'abonner",
    zero_spam: "Zéro spam. Seulement des expériences de classe mondiale. Désabonnez-vous à tout moment.",
    pricing: "Tarifs"
  },
  location: {
    set_home_address: "Définissez votre adresse domicile pour trouver des lieux près de vous",
    enter_location: "Entrez votre localisation...",
    enter_manually: "Entrez votre localisation manuellement:",
    location_example: "ex., Paris, Londres, Nairobi...",
    use_location: "Utiliser cette localisation",
    popular_locations: "Localisations populaires:",
    continue_without: "Continuer sans adresse",
    set_home: "Définir l'adresse domicile",
    maybe_later: "Peut-être plus tard",
    location_used: "Votre localisation est utilisée pour afficher les propriétés nearby"
  },
  categories: {
    beach_relaxation: "Plage et Détente",
    adventure_sports: "Aventure et Sports",
    cultural_experiences: "Expériences Culturelles",
    wildlife_safari: "Faune et Safari",
    luxury_comfort: "Luxe et Confort",
    family_friendly: "Familial",
    romantic_getaway: "Échappée Romantique",
    business_travel: "Voyages d'Affaires"
  },
  view: {
    list: "Liste",
    map: "Carte"
  },
  guest_access: {
    sign_in_continue: "Connectez-vous pour continuer",
    login_or: "ou"
  },
  pricing: {
    choose_plan: "Choisissez un plan qui correspond à votre croissance. Gérez les réservations, analyses et fonctionnalités intelligentes d'hébergement.",
    starter: "Débutant",
    professional: "Professionnel",
    enterprise: "Entreprise",
    most_powerful: "Le Plus Puissant",
    monthly: "/ mensuel",
    properties_limit: "Limite de Propriétés",
    properties_limit_desc: "Nombre maximum de propriétés autorisées",
    bookings_per_month: "Réservations par Mois",
    bookings_per_month_desc: "Réservations maximum par mois",
    bookings_limit: "Limite de Réservations",
    bookings_limit_desc: "Nombre maximum de réservations par mois",
    team_members: "Membres de l'Équipe",
    team_members_desc: "Nombre de membres d'équipe autorisés",
    ai_dynamic_pricing: "Tarification Dynamique IA",
    ai_dynamic_pricing_desc: "Optimisation des tarifs dynamiques avec IA",
    analytics_dashboard: "Tableau de Bord Analytique",
    analytics_dashboard_desc: "Analyses avancées et rapports",
    priority_support: "Support Prioritaire",
    priority_support_desc: "Support client prioritaire 24/7",
    api_access: "Accès API",
    api_access_desc: "Accès API pour intégrations",
    advanced_analytics: "Analyses Avancées",
    advanced_analytics_desc: "Analyses détaillées et idées",
    custom_branding: "Marque Personnalisée",
    custom_branding_desc: "Options de marque personnalisée",
    featured_listings: "Annonces Vedettes",
    featured_listings_desc: "Placement prioritaire dans les résultats de recherche",
    ai_concierge: "Concierge IA",
    ai_concierge_desc: "Communication avec les hôtes via IA",
    need_more_power: "Besoin de plus de puissance ?",
    saas_addons: "Compléments SaaS",
    team_expansion_addon: "Expansion d'Équipe",
    team_expansion_desc: "Ajoutez 5 membres d'équipe supplémentaires",
    premium_insurance: "Assurance Premium",
    premium_insurance_desc: "Assurance complète de propriété et responsabilité",
    spotlight_boost: "Boost Spotlight",
    spotlight_boost_desc: "Placement vedette pendant 7 jours dans les résultats de recherche"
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
    removed: "已删除",
    confirm: "确认",
    book: "预订",
    details: "详情",
    check: "检查",
    confirm_pay: "确认并支付",
    message: "消息",
    learn_more: "了解更多",
    edit: "编辑",
    cancel: "取消",
    mark_read: "标记为已读",
    download_invoice: "下载发票",
    download_receipt: "下载收据",
    processing: "处理中...",
    back: "返回",
    upgrade: "升级",
    close: "关闭"
  },
  home: {
    hero: "快速找到适合您计划的住宿。",
    heroSubtitle: "深受客人们喜爱的住所，全程掌控。",
    placeholder: "您想去哪里？（城市、街区或整个国家）",
    empty: "未找到结果。请尝试不同的日期或筛选条件。",
    experiencesTitle: "体验",
    experiencesSubtitle: "由当地专家策划的活动。"
  },
  footer: {
    platform: "平台",
    global_discovery: "全球发现",
    curated_experiences: "精选体验",
    smart_intelligence: "智能住宿™",
    business_stays: "商务住宿",
    eco_friendly: "环保之家",
    hosting_solutions: "托管方案",
    why_host: "为什么选择出租？",
    smart_pricing: "智能定价 AI",
    asset_mgmt: "资产管理",
    safety_hub: "房东安全中心",
    community: "社区与论坛",
    company: "公司",
    vision: "我们的愿景",
    sustainability: "可持续发展",
    trust_safety: "信任与安全",
    careers: "职业生涯",
    press: "新闻中心",
    support_legal: "支持与法律",
    help_center: "24/7 帮助中心",
    cancellation: "取消政策",
    privacy: "隐私控制",
    accessibility: "无障碍",
    status: "系统状态"
  },
  prompt: {
    detected: "我们检测到您的语言是中文。",
    question: "您想继续使用中文吗？",
    keep: "保留中文",
    switch: "切换到英文"
  },
  addons: {
    team_expansion: "团队扩展",
    team_desc: "增加多达10名额外的管理人员。5美元/席位/月。",
    insurance: "高级保险",
    insurance_desc: "额外的责任保障。1.5美元/预订。",
    boost: "聚光灯提升",
    boost_desc: "让您的房源保持在搜索结果前5名。10美元/周。",
    purchase: "购买插件",
    activate: "激活流程",
    purchase_boost: "购买提升"
  },
  alerts: {
    no_active_alerts: "无活跃警报。",
    check_back_later: "稍后再查看。",
    notifications: "通知"
  },
  onboarding: {
    explorer: "探索者",
    trust_score: "信任分数",
    identity_strength: "身份强度",
    loyalty: "忠诚度",
    stays: "住宿",
    trust_badges: "信任徽章",
    new_traveler: "新旅行者",
    global_profile: "全球档案",
    adaptive_preferences: "自适应账户偏好",
    full_name: "全名",
    preferred_language: "首选语言",
    native_currency: "本币",
    data_privacy_control: "数据与隐私控制",
    export_data_desc: "根据GDPR/CCPA导出您的数据或请求账户删除。",
    your_stays: "您的住宿",
    global_portfolio: "全球酒店投资组合",
    loyalty_points: "忠诚度积分",
    global_trust: "全球信任",
    no_journeys: "尚未计划旅程",
    start_experience: "立即开始您的全球体验。",
    unlock_experiences: "解锁全球体验"
  },
  landing: {
    tagline: "全球酒店操作系统。",
    subtitle: "我们为全球房东和旅行者架起高端住宿与智能、信任优先自动化之间的桥梁。",
    connect_community: "与我们的社区联系",
    join_movement: "加入全球运动",
    stay_smart: "智能住宿。",
    travel_purpose: "有目的地旅行。",
    subscribe_alerts: "订阅Smart Stay Intelligence™警报，优先获取独家全球房源和旅行洞察。",
    enter_email: "输入您的邮箱获取洞察...",
    subscribe: "订阅",
    zero_spam: "零垃圾邮件。只有世界级体验。随时取消订阅。",
    pricing: "定价"
  },
  location: {
    set_home_address: "设置您的家庭地址以查找附近的地方",
    enter_location: "输入您的位置...",
    enter_manually: "手动输入您的位置：",
    location_example: "例如，纽约、伦敦、内罗毕...",
    use_location: "使用此位置",
    popular_locations: "热门位置：",
    continue_without: "不使用地址继续",
    set_home: "设置家庭地址",
    maybe_later: "稍后",
    location_used: "您的位置用于显示附近的房产"
  },
  categories: {
    beach_relaxation: "海滩与休闲",
    adventure_sports: "冒险与运动",
    cultural_experiences: "文化体验",
    wildlife_safari: "野生动物与狩猎",
    luxury_comfort: "奢华与舒适",
    family_friendly: "家庭友好",
    romantic_getaway: "浪漫度假",
    business_travel: "商务旅行"
  },
  view: {
    list: "列表",
    map: "地图"
  },
  guest_access: {
    sign_in_continue: "登录以继续",
    login_or: "或"
  },
  pricing: {
    choose_plan: "选择适合您增长的计划。管理预订、分析和智能托管功能。",
    starter: "入门版",
    professional: "专业版",
    enterprise: "企业版",
    most_powerful: "最强大",
    monthly: "/ 月",
    properties_limit: "房产限制",
    properties_limit_desc: "允许的最大房产数量",
    bookings_per_month: "每月预订",
    bookings_per_month_desc: "每月最大预订数",
    bookings_limit: "预订限制",
    bookings_limit_desc: "每月最大预订数量",
    team_members: "团队成员",
    team_members_desc: "允许的团队成员数量",
    ai_dynamic_pricing: "AI动态定价",
    ai_dynamic_pricing_desc: "AI驱动的动态定价优化",
    analytics_dashboard: "分析仪表板",
    analytics_dashboard_desc: "高级分析和报告",
    priority_support: "优先支持",
    priority_support_desc: "24/7优先客户支持",
    api_access: "API访问",
    api_access_desc: "用于集成的API访问",
    advanced_analytics: "高级分析",
    advanced_analytics_desc: "详细分析和洞察",
    custom_branding: "自定义品牌",
    custom_branding_desc: "自定义品牌选项",
    featured_listings: "特色房源",
    featured_listings_desc: "搜索结果中的优先位置",
    ai_concierge: "AI管家",
    ai_concierge_desc: "AI驱动的客人沟通",
    need_more_power: "需要更多功能？",
    saas_addons: "SaaS附加组件",
    team_expansion_addon: "团队扩展",
    team_expansion_desc: "增加5名额外团队成员",
    premium_insurance: "高级保险",
    premium_insurance_desc: "全面的财产和责任保险",
    spotlight_boost: "聚光灯提升",
    spotlight_boost_desc: "搜索结果中7天特色展示"
  }
};

const de = {
  common: {
    stays: "Unterkünfte",
    explore: "Entdecken",
    bookings: "Buchungen",
    trips: "Reisen",
    profile: "Profil",
    host: "Gastgeber werden",
    search: "Suchen",
    sign_in: "Anmelden",
    sign_out: "Abmelden",
    save: "Speichern",
    saved: "Gespeichert",
    removed: "Entfernt",
    confirm: "Bestätigen",
    book: "Buchen",
    details: "Details",
    check: "Prüfen",
    confirm_pay: "Bestätigen & Bezahlen",
    message: "Nachricht",
    learn_more: "Mehr erfahren",
    edit: "Bearbeiten",
    cancel: "Abbrechen",
    mark_read: "Als gelesen markieren",
    download_invoice: "Rechnung herunterladen",
    download_receipt: "Beleg herunterladen",
    processing: "Verarbeitung...",
    back: "Zurück",
    upgrade: "Upgrade",
    close: "Schließen"
  },
  home: {
    hero: "Finden Sie Unterkünfte, die zu Ihren Plänen passen.",
    heroSubtitle: "Orte, die Gäste lieben, mit voller Kontrolle verwaltet.",
    placeholder: "Wohin geht die Reise? (Stadt, Viertel oder Land)",
    empty: "Keine Ergebnisse gefunden. Versuchen Sie andere Daten oder Filter.",
    experiencesTitle: "Erlebnisse",
    experiencesSubtitle: "Von lokalen Experten kuratierte Aktivitäten."
  },
  footer: {
    platform: "Plattform",
    global_discovery: "Globale Entdeckung",
    curated_experiences: "Kuratierte Erlebnisse",
    smart_intelligence: "Smart Stay Intelligence™",
    business_stays: "Geschäftsreisen",
    eco_friendly: "Umweltfreundliche Häuser",
    hosting_solutions: "Hosting-Lösungen",
    why_host: "Warum bei uns hosten?",
    smart_pricing: "Smart Pricing AI",
    asset_mgmt: "Asset Management",
    safety_hub: "Gastgeber-Sicherheitszentrum",
    community: "Community & Foren",
    company: "Unternehmen",
    vision: "Unsere Vision",
    sustainability: "Nachhaltigkeit",
    trust_safety: "Vertrauen & Sicherheit",
    careers: "Karriere",
    press: "Pressemappe",
    support_legal: "Support & Rechtliches",
    help_center: "Hilfe-Center 24/7",
    cancellation: "Stornierungsbedingungen",
    privacy: "Datenschutzkontrolle",
    accessibility: "Barrierefreiheit",
    status: "Systemstatus"
  },
  prompt: {
    detected: "Wir haben Ihre Sprache als Deutsch erkannt.",
    question: "Möchten Sie auf Deutsch fortfahren?",
    keep: "Deutsch beibehalten",
    switch: "Auf Englisch umstellen"
  },
  addons: {
    team_expansion: "Teamerweiterung",
    team_desc: "Fügen Sie bis zu 10 zusätzliche Manager hinzu. 5 $/Sitz/Monat.",
    insurance: "Premium-Versicherung",
    insurance_desc: "Zusätzliche Haftpflichtdeckung. 1,5 $/Buchung.",
    boost: "Spotlight-Boost",
    boost_desc: "Halten Sie Ihre Anzeige in den Top 5. 10 $/Woche.",
    purchase: "Add-on kaufen",
    activate: "Fluss aktivieren",
    purchase_boost: "Boost kaufen"
  },
  alerts: {
    no_active_alerts: "Keine aktiven Warnungen.",
    check_back_later: "Kommen Sie später wieder.",
    notifications: "Benachrichtigungen"
  },
  onboarding: {
    explorer: "Entdecker",
    trust_score: "Vertrauensscore",
    identity_strength: "Identitätsstärke",
    loyalty: "Loyalität",
    stays: "Aufenthalte",
    trust_badges: "Vertrauensabzeichen",
    new_traveler: "Neuer Reisender",
    global_profile: "Globales Profil",
    adaptive_preferences: "Adaptive Kontoeinstellungen",
    full_name: "Vollständiger Name",
    preferred_language: "Bevorzugte Sprache",
    native_currency: "Heimwährung",
    data_privacy_control: "Daten- & Datenschutzkontrolle",
    export_data_desc: "Exportieren Sie Ihre Daten oder fordern Sie Kontolöschung gemäß DSGVO/CCPA.",
    your_stays: "Ihre Aufenthalte",
    global_portfolio: "Globale Gastfreundschafts-Portfolio",
    loyalty_points: "Treuepunkte",
    global_trust: "Globales Vertrauen",
    no_journeys: "Keine Reisen geplant",
    start_experience: "Beginnen Sie heute Ihr globales Erlebnis.",
    unlock_experiences: "Globale Erlebnisse freischalten"
  },
  landing: {
    tagline: "Das globale Gastfreundschafts-Betriebssystem.",
    subtitle: "Wir überbrücken die Lücke zwischen hochwertigen Aufenthalten und intelligenter, vertrauensbasierter Automatisierung für Gastgeber und Reisende weltweit.",
    connect_community: "Verbinden Sie sich mit unserer Community",
    join_movement: "Schließen Sie sich der globalen Bewegung an",
    stay_smart: "Klug aufhalten.",
    travel_purpose: "Mit Zweck reisen.",
    subscribe_alerts: "Abonnieren Sie Smart Stay Intelligence™-Warnungen und erhalten Sie Erstzugriff auf exklusive globale Angebote und Reise-Einblicke.",
    enter_email: "Geben Sie Ihre E-Mail für Einblicke ein...",
    subscribe: "Abonnieren",
    zero_spam: "Null Spam. Nur erstklassige Erlebnisse. Jederzeit abbestellbar.",
    pricing: "Preise"
  },
  location: {
    set_home_address: "Legen Sie Ihre Heimatadresse fest, um Orte in der Nähe zu finden",
    enter_location: "Standort eingeben...",
    enter_manually: "Standort manuell eingeben:",
    location_example: "z.B., New York, London, Nairobi...",
    use_location: "Diesen Standort verwenden",
    popular_locations: "Beliebte Standorte:",
    continue_without: "Ohne Adresse fortfahren",
    set_home: "Heimatadresse festlegen",
    maybe_later: "Vielleicht später",
    location_used: "Ihr Standort wird verwendet, um nahegelegene Immobilien anzuzeigen"
  },
  categories: {
    beach_relaxation: "Strand & Entspannung",
    adventure_sports: "Abenteuer & Sport",
    cultural_experiences: "Kulturelle Erlebnisse",
    wildlife_safari: "Wildtier & Safari",
    luxury_comfort: "Luxus & Komfort",
    family_friendly: "Familienfreundlich",
    romantic_getaway: "Romantischer Rückzugsort",
    business_travel: "Geschäftsreisen"
  },
  view: {
    list: "Liste",
    map: "Karte"
  },
  guest_access: {
    sign_in_continue: "Anmelden um fortzufahren",
    login_or: "oder"
  },
  pricing: {
    choose_plan: "Wählen Sie einen Plan, der Ihrem Wachstum entspricht. Verwalten Sie Buchungen, Analysen und intelligente Hosting-Funktionen.",
    starter: "Starter",
    professional: "Professionell",
    enterprise: "Unternehmen",
    most_powerful: "Leistungsstärkste",
    monthly: "/ monatlich",
    properties_limit: "Immobilien-Limit",
    properties_limit_desc: "Maximale Anzahl erlaubter Immobilien",
    bookings_per_month: "Buchungen pro Monat",
    bookings_per_month_desc: "Maximale Buchungen pro Monat",
    bookings_limit: "Buchungs-Limit",
    bookings_limit_desc: "Maximale Anzahl von Buchungen pro Monat",
    team_members: "Teammitglieder",
    team_members_desc: "Anzahl erlaubter Teammitglieder",
    ai_dynamic_pricing: "KI-Dynamische Preisgestaltung",
    ai_dynamic_pricing_desc: "KI-gestützte dynamische Preisoptimierung",
    analytics_dashboard: "Analyse-Dashboard",
    analytics_dashboard_desc: "Erweiterte Analysen und Berichte",
    priority_support: "Prioritäts-Support",
    priority_support_desc: "24/7 Prioritäts-Kundensupport",
    api_access: "API-Zugang",
    api_access_desc: "API-Zang für Integrationen",
    advanced_analytics: "Erweiterte Analysen",
    advanced_analytics_desc: "Detaillierte Analysen und Einblicke",
    custom_branding: "Benutzerdefiniertes Branding",
    custom_branding_desc: "Optionen für benutzerdefiniertes Branding",
    featured_listings: "Vorgestellte Angebote",
    featured_listings_desc: "Prioritätsplatzierung in Suchergebnissen",
    ai_concierge: "KI-Concierge",
    ai_concierge_desc: "KI-gestützte Gastkommunikation",
    need_more_power: "Benötigen Sie mehr Leistung?",
    saas_addons: "SaaS-Add-ons",
    team_expansion_addon: "Team-Erweiterung",
    team_expansion_desc: "5 zusätzliche Teammitglieder hinzufügen",
    premium_insurance: "Premium-Versicherung",
    premium_insurance_desc: "Umfassende Immobilien- und Haftpflichtversicherung",
    spotlight_boost: "Spotlight-Boost",
    spotlight_boost_desc: "7-tägige vorgestellte Platzierung in Suchergebnissen"
  }
};

const ja = {
  common: {
    stays: "宿泊施設",
    explore: "探す",
    bookings: "予約",
    trips: "旅行",
    profile: "プロフィール",
    host: "ホストになる",
    search: "検索",
    sign_in: "ログイン",
    sign_out: "ログアウト",
    save: "保存",
    saved: "保存済み",
    removed: "削除済み",
    confirm: "確認",
    book: "予約する",
    details: "詳細",
    check: "確認",
    confirm_pay: "確認して支払う",
    message: "メッセージ",
    learn_more: "詳細はこちら",
    edit: "編集",
    cancel: "キャンセル",
    mark_read: "既読にする",
    download_invoice: "請求書をダウンロード",
    download_receipt: "領収書をダウンロード",
    processing: "処理中...",
    back: "戻る",
    upgrade: "アップグレード",
    close: "閉じる"
  },
  home: {
    hero: "あなたの計画にぴったりの宿泊先を素早く見つけましょう。",
    heroSubtitle: "ゲストに愛される場所を、トータルコントロールで管理。",
    placeholder: "目的地はどちらですか？（都市、近隣、または国全体）",
    empty: "結果が見つかりませんでした。別の日程やフィルターをお試しください。",
    experiencesTitle: "体験",
    experiencesSubtitle: "現地の専門家が厳選したアクティビティ。"
  },
  footer: {
    platform: "プラットフォーム",
    global_discovery: "グローバルディスカバリー",
    curated_experiences: "厳選された体験",
    smart_intelligence: "Smart Stay Intelligence™",
    business_stays: "ビジネス宿泊",
    eco_friendly: "エコフレンドリーな住宅",
    hosting_solutions: "ホスティングソリューション",
    why_host: "ホストになる理由",
    smart_pricing: "スマートプライシングAI",
    asset_mgmt: "資産管理",
    safety_hub: "ホスト安全ハブ",
    community: "コミュニティとフォーラム",
    company: "会社概要",
    vision: "私たちのビジョン",
    sustainability: "サステナビリティ",
    trust_safety: "信頼と安全",
    careers: "採用情報",
    press: "プレスキット",
    support_legal: "サポートと法的事項",
    help_center: "ヘルプセンター 24/7",
    cancellation: "キャンセルポリシー",
    privacy: "プライバシーコントロール",
    accessibility: "アクセシビリティ",
    status: "ステータスページ"
  },
  prompt: {
    detected: "言語設定を日本語として検出しました。",
    question: "日本語で続けますか？",
    keep: "日本語のまま",
    switch: "英語に切り替える"
  },
  addons: {
    team_expansion: "チーム拡張",
    team_desc: "最大10名のマネージャーを追加可能。月額5ドル/名。",
    insurance: "プレミアム保険",
    insurance_desc: "追加の賠償責任保険。1予約あたり1.5ドル。",
    boost: "スポットライトブースト",
    boost_desc: "検索結果の上位5位を維持。週額10ドル。",
    purchase: "アドオンを購入",
    activate: "フローを有効化",
    purchase_boost: "ブーストを購入"
  },
  alerts: {
    no_active_alerts: "アクティブなアラートはありません。",
    check_back_later: "後でもう一度確認してください。",
    notifications: "通知"
  },
  onboarding: {
    explorer: "エクスプローラー",
    trust_score: "トラストスコア",
    identity_strength: "アイデンティティ強度",
    loyalty: "ロイヤルティ",
    stays: "宿泊",
    trust_badges: "トラストバッジ",
    new_traveler: "新しい旅行者",
    global_profile: "グローバルプロフィール",
    adaptive_preferences: "アダプティブアカウント設定",
    full_name: "氏名",
    preferred_language: "希望言語",
    native_currency: "ネイティブ通貨",
    data_privacy_control: "データとプライバシー制御",
    export_data_desc: "GDPR/CCPAに基づきデータをエクスポートするか、アカウント削除をリクエストしてください。",
    your_stays: "あなたの宿泊",
    global_portfolio: "グローバルホスピタリティポートフォリオ",
    loyalty_points: "ロイヤルティポイント",
    global_trust: "グローバルトラスト",
    no_journeys: "計画されている旅程はありません",
    start_experience: "今日、あなたのグローバル体験を始めましょう。",
    unlock_experiences: "グローバル体験をアンロック"
  },
  landing: {
    tagline: "グローバルホスピタリティオペレーティングシステム。",
    subtitle: "世界中のホストと旅行者のために、高級宿泊施設とインテリジェントで信頼第一の自動化とのギャップを埋めます。",
    connect_community: "私たちのコミュニティと繋がる",
    join_movement: "グローバルムーブメントに参加",
    stay_smart: "スマートに滞在。",
    travel_purpose: "目的を持って旅行。",
    subscribe_alerts: "Smart Stay Intelligence™アラートを購読して、独占的なグローバルリストと旅行洞察へのファーストアクセスを取得。",
    enter_email: "洞察のためにメールを入力...",
    subscribe: "購読する",
    zero_spam: "ゼロスパム。世界クラスの体験のみ。いつでも配信停止。",
    pricing: "料金"
  },
  location: {
    set_home_address: "近くの場所を見つけるために自宅住所を設定",
    enter_location: "場所を入力...",
    enter_manually: "手動で場所を入力：",
    location_example: "例：ニューヨーク、ロンドン、ナイロビ...",
    use_location: "この場所を使用",
    popular_locations: "人気の場所：",
    continue_without: "住所なしで続行",
    set_home: "自宅住所を設定",
    maybe_later: "後で",
    location_used: "あなたの場所は近くのプロパティを表示するために使用されます"
  },
  categories: {
    beach_relaxation: "ビーチとリラックス",
    adventure_sports: "アドベンチャーとスポーツ",
    cultural_experiences: "文化的体験",
    wildlife_safari: "野生動物とサファリ",
    luxury_comfort: "ラグジュアリーと快適さ",
    family_friendly: "ファミリーフレンドリー",
    romantic_getaway: "ロマンチックなゲットアウェイ",
    business_travel: "ビジネス旅行"
  },
  view: {
    list: "リスト",
    map: "マップ"
  },
  guest_access: {
    sign_in_continue: "続行するにはサインイン",
    login_or: "または"
  },
  pricing: {
    choose_plan: "あなたの成長に合ったプランを選択。予約、分析、スマートホスティング機能を管理。",
    starter: "スターター",
    professional: "プロフェッショナル",
    enterprise: "エンタープライズ",
    most_powerful: "最も強力",
    monthly: "/ 月額",
    properties_limit: "プロパティ制限",
    properties_limit_desc: "許可される最大プロパティ数",
    bookings_per_month: "月間予約",
    bookings_per_month_desc: "月間最大予約数",
    bookings_limit: "予約制限",
    bookings_limit_desc: "月間の最大予約数",
    team_members: "チームメンバー",
    team_members_desc: "許可されるチームメンバー数",
    ai_dynamic_pricing: "AI動的価格設定",
    ai_dynamic_pricing_desc: "AI駆動の動的価格最適化",
    analytics_dashboard: "分析ダッシュボード",
    analytics_dashboard_desc: "高度な分析とレポート",
    priority_support: "優先サポート",
    priority_support_desc: "24/7優先カスタマーサポート",
    api_access: "APIアクセス",
    api_access_desc: "統合用のAPIアクセス",
    advanced_analytics: "高度な分析",
    advanced_analytics_desc: "詳細な分析と洞察",
    custom_branding: "カスタムブランディング",
    custom_branding_desc: "カスタムブランディングオプション",
    featured_listings: "注目リスト",
    featured_listings_desc: "検索結果での優先配置",
    ai_concierge: "AIコンシェルジュ",
    ai_concierge_desc: "AI駆動のゲストコミュニケーション",
    need_more_power: "より多くのパワーが必要ですか？",
    saas_addons: "SaaSアドオン",
    team_expansion_addon: "チーム拡張",
    team_expansion_desc: "5名の追加チームメンバーを追加",
    premium_insurance: "プレミアム保険",
    premium_insurance_desc: "包括的なプロパティと賠償責任保険",
    spotlight_boost: "スポットライトブースト",
    spotlight_boost_desc: "検索結果で7日間の注目表示"
  }
};

const translations: Record<LanguageCode, any> = { en, es, fr, zh, de, ja };

const langNames: Record<LanguageCode, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  zh: "中文",
  de: "Deutsch",
  ja: "日本語"
};

const exchangeRates: Record<CurrencyCode, number> = {
  'USD': 1.0,
  'EUR': 0.92,
  'KES': 130.0,
  'JPY': 150.0,
  'GBP': 0.79,
  'CNY': 7.2
};

const currencySymbols: Record<CurrencyCode, string> = {
  'USD': '$', 'EUR': '€', 'KES': 'KSh', 'JPY': '¥', 'GBP': '£', 'CNY': '¥'
};

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [lang, setLang] = useState<LanguageCode>('en');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [detectedLang, setDetectedLang] = useState<LanguageCode | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('bnb_lang') as LanguageCode;
    const savedCurrency = localStorage.getItem('bnb_currency') as CurrencyCode;
    const confirmed = localStorage.getItem('bnb_lang_confirmed') === 'true';

    if (savedLang) setLang(savedLang);
    else if (user?.preferred_language) setLang(user.preferred_language as LanguageCode);
    else {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      let detected: LanguageCode = 'en';
      if (timezone.includes('Paris') || timezone.includes('Brussels')) detected = 'fr';
      else if (timezone.includes('Madrid') || timezone.includes('Mexico') || timezone.includes('Buenos_Aires')) detected = 'es';
      else if (timezone.includes('Berlin') || timezone.includes('Vienna')) detected = 'de';
      else if (timezone.includes('Tokyo')) detected = 'ja';
      else if (timezone.includes('Shanghai') || timezone.includes('Beijing')) detected = 'zh';
      else {
          const browserLang = navigator.language.split('-')[0] as LanguageCode;
          const supportedLangs: LanguageCode[] = ['en', 'es', 'fr', 'zh', 'de', 'ja'];
          if (supportedLangs.includes(browserLang)) detected = browserLang;
      }
      if (detected !== 'en') {
        setLang(detected);
        setDetectedLang(detected);
        if (!confirmed) setShowPrompt(true);
      }
    }

    if (savedCurrency) setCurrency(savedCurrency);
    else if (user?.preferred_currency) setCurrency(user.preferred_currency as CurrencyCode);
  }, [user]);

  const changeLanguage = useCallback((newLang: LanguageCode) => {
    setLang(newLang);
    localStorage.setItem('bnb_lang', newLang);
    setShowPrompt(false);
  }, []);

  const changeCurrency = useCallback((newCurrency: CurrencyCode) => {
    setCurrency(newCurrency);
    localStorage.setItem('bnb_currency', newCurrency);
    setShowPrompt(false);
  }, []);

  const formatPrice = useCallback((amount: number, fromCurrency: string = 'USD') => {
    const fromRate = exchangeRates[fromCurrency as CurrencyCode] || 1.0;
    const toRate = exchangeRates[currency] || 1.0;
    const converted = (amount / fromRate) * toRate;
    return `${currencySymbols[currency]}${converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }, [currency]);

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

    // Fallback mechanism: if translation not found in current language, try English
    let text = result || (() => {
      let fallbackResult: any = translations['en'];
      for (const key of keys) {
        fallbackResult = fallbackResult?.[key];
      }
      return fallbackResult;
    })();

    // Final fallback: return the key path if no translation found
    if (!text) {
      text = path;
    }

    if (tokens) {
      Object.entries(tokens).forEach(([key, value]) => {
        text = text.replace(`{${key}}`, String(value));
      });
    }

    return text;
  };

  return React.createElement(TranslationContext.Provider, {
    value: {
      t, lang, changeLanguage, currency, changeCurrency, formatPrice,
      detectedLang, showPrompt, confirmLanguage, dismissPrompt
    }
  }, children);
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) throw new Error('useTranslation must be used within a TranslationProvider');
  return context;
};
