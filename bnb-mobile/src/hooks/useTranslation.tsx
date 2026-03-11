'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LanguageCode = 'en' | 'es' | 'fr' | 'zh' | 'de' | 'ja';
export type CurrencyCode = 'USD' | 'EUR' | 'KES' | 'JPY' | 'GBP' | 'CNY' | 'AUD' | 'BRL' | 'BGN' | 'CAD' | 'CLP' | 'COP' | 'CRC' | 'CZK' | 'DKK' | 'EGP' | 'AED' | 'GHS' | 'HKD' | 'HUF' | 'INR' | 'IDR' | 'ILS' | 'KZT' | 'MYR' | 'MXN' | 'MAD' | 'TWD' | 'NZD' | 'NOK' | 'PEN' | 'PHP' | 'PLN' | 'QAR' | 'RON' | 'SAR' | 'SGD' | 'ZAR' | 'KRW' | 'SEK' | 'CHF' | 'THB' | 'TRY' | 'UGX' | 'UAH' | 'UYU' | 'VND';

export interface TranslationContextType {
  t: (path: string, tokens?: Record<string, string | number>) => string;
  lang: LanguageCode;
  changeLanguage: (newLang: LanguageCode) => void;
  currency: CurrencyCode;
  changeCurrency: (newCurrency: CurrencyCode) => void;
  formatPrice: (amount: number, fromCurrency?: string) => string;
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
    back: "Back",
    upgrade: "Upgrade",
    close: "Close",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    retry: "Retry",
    next: "Next",
    previous: "Previous",
    done: "Done",
    skip: "Skip"
  },
  auth: {
    welcome_back: "Welcome back",
    sign_in_to_continue: "Sign in to continue",
    email_address: "Email Address",
    password: "Password",
    forgot_password: "Forgot password?",
    phone_number: "Phone number",
    get_code: "Get Code",
    verify_and_sign_in: "Verify & Sign In",
    change_phone_number: "Change phone number",
    dont_have_account: "Don't have an account?",
    sign_up: "Sign up",
    already_member: "Already a member?",
    are_you_property_manager: "Are you Property Manager?",
    manager_login: "Manager Login",
    guest_login: "Guest Login",
    switch_to_guest_login: "Switch to Guest Login",
    switch_to_manager_login: "Switch to Manager Login",
    // Additional keys for LoginScreen
    sign_in_cancelled: "Sign In Cancelled",
    you_cancelled: "You cancelled the sign in process",
    google_sign_in: "Google Sign In",
    failed_google: "Failed to sign in with Google",
    missing_fields: "Missing Fields",
    enter_both: "Please enter both email and password",
    unauthorized: "Unauthorized",
    admin_only: "This area is for administrators only",
    invalid_credentials: "Invalid credentials",
    login_failed: "Login Failed",
    invalid_phone: "Invalid Phone Number",
    enter_valid_phone: "Please enter a valid phone number",
    code_sent: "Code Sent",
    check_phone: "Please check your phone for the verification code",
    failed_send_code: "Failed to send verification code",
    error: "Error",
    invalid_input: "Invalid Input",
    enter_complete_code: "Please enter the complete verification code",
    invalid_code: "Invalid verification code",
    verification_failed: "Verification Failed",
    property_manager: "Property Manager",
    sign_in: "Sign In",
    continue_with_google: "Continue with Google",
    or: "OR",
    phone: "Phone",
    email: "Email",
    login: "Login",
    verify: "Verify",
    switch_to_guest: "Switch to Guest Login"
  },
  onboarding: {
    welcome: "Welcome to AIRBnb",
    start_journey: "Start your journey into premium comfort",
    master_registration_enabled: "Master Registration Access Enabled",
    select_account_type: "Select account type",
    guest: "Guest",
    manager: "Manager",
    first_name: "First Name",
    last_name: "Last Name",
    business_name: "Business Name",
    create_account: "Create Account",
    complete_profile: "Complete your profile",
    add_photo: "Add Photo",
    verify_identity: "Verify Identity",
    setup_preferences: "Setup Preferences",
    // Additional keys for OnboardingScreen
    welcomeDesc: "Discover amazing places to stay around the world",
    explore: "Explore Properties",
    exploreDesc: "Find the perfect home for your next adventure",
    book: "Book Easily",
    bookDesc: "Simple and secure booking process",
    skip: "Skip",
    next: "Next",
    start: "Get Started"
  },
  home: {
    hero: "Find stays that fit your plans — fast.",
    hero_subtitle: "Places guests love, managed with total control.",
    search_placeholder: "Where are you going?",
    popular_destinations: "Popular Destinations",
    nearby_properties: "Nearby Properties",
    recommended_for_you: "Recommended for You",
    experiences: "Experiences",
    adventures: "Adventures",
    find_next_stay: "Find Your Next Stay",
    stays_fit_plans: "Stays That Fit Your Plans",
    browse_unique: "Browse unique homes and experiences",
    categories: {
      beach_relaxation: "Beach & Relaxation",
      adventure_sports: "Adventure & Sports",
      cultural_experiences: "Cultural Experiences",
      wildlife_safari: "Wildlife & Safari",
      luxury_comfort: "Luxury & Comfort",
      family_friendly: "Family Friendly",
      romantic_getaway: "Romantic Getaway",
      business_travel: "Business Travel"
    }
  },
  philosophy: {
    stays_for_every_occasion: "Stays for Every Occasion",
    find_homes_description: "Find homes and experiences that fit your style, from cozy cottages to modern villas."
  },
  property: {
    photos: "Photos",
    amenities: "Amenities",
    location: "Location",
    reviews: "Reviews",
    host_info: "Host Information",
    house_rules: "House Rules",
    cancellation_policy: "Cancellation Policy",
    availability: "Availability",
    book_now: "Book Now",
    contact_host: "Contact Host",
    save_property: "Save Property",
    share_property: "Share Property",
    check_in: "Check-in",
    check_out: "Check-out",
    guests: "Guests",
    price_per_night: "Price per night",
    total_price: "Total price",
    service_fee: "Service fee",
    cleaning_fee: "Cleaning fee",
    taxes: "Taxes"
  },
  booking: {
    booking_confirmation: "Booking Confirmation",
    booking_successful: "Booking Successful!",
    booking_details: "Booking Details",
    payment_method: "Payment Method",
    add_payment_method: "Add Payment Method",
    card_number: "Card Number",
    expiry_date: "Expiry Date",
    cvv: "CVV",
    cardholder_name: "Cardholder Name",
    save_card: "Save Card",
    mpesa_payment: "M-Pesa Payment",
    phone_number_required: "Phone number required",
    enter_mpesa_code: "Enter M-Pesa code",
    confirm_payment: "Confirm Payment",
    payment_successful: "Payment Successful",
    payment_failed: "Payment Failed",
    booking_pending: "Booking Pending",
    booking_confirmed: "Booking Confirmed",
    booking_cancelled: "Booking Cancelled"
  },
  profile: {
    my_profile: "My Profile",
    personal_info: "Personal Information",
    booking_history: "Booking History",
    payment_methods: "Payment Methods",
    notifications: "Notifications",
    settings: "Settings",
    help_support: "Help & Support",
    about: "About",
    privacy_policy: "Privacy Policy",
    terms_of_service: "Terms of Service",
    logout: "Logout",
    edit_profile: "Edit Profile",
    change_password: "Change Password",
    language: "Language",
    currency: "Currency"
  },
  host: {
    my_properties: "My Properties",
    add_property: "Add Property",
    property_details: "Property Details",
    property_photos: "Property Photos",
    pricing_settings: "Pricing Settings",
    availability_settings: "Availability Settings",
    booking_requests: "Booking Requests",
    current_bookings: "Current Bookings",
    earnings: "Earnings",
    reviews: "Reviews",
    calendar: "Calendar",
    messages: "Messages",
    analytics: "Analytics",
    property_name: "Property Name",
    property_type: "Property Type",
    property_address: "Property Address",
    description: "Description",
    bedrooms: "Bedrooms",
    bathrooms: "Bathrooms",
    max_guests: "Max Guests",
    base_price: "Base Price",
    weekend_price: "Weekend Price",
    weekly_discount: "Weekly Discount",
    monthly_discount: "Monthly Discount"
  },
  notifications: {
    new_booking: "New Booking",
    booking_confirmation: "Booking Confirmation",
    booking_cancellation: "Booking Cancellation",
    payment_received: "Payment Received",
    message_received: "Message Received",
    review_received: "Review Received",
    property_approved: "Property Approved",
    property_rejected: "Property Rejected",
    special_offer: "Special Offer",
    system_update: "System Update",
    marketing: "Marketing",
    no_notifications: "No notifications",
    mark_all_read: "Mark all as read",
    notification_settings: "Notification Settings"
  },
  errors: {
    network_error: "Network error. Please check your connection.",
    server_error: "Server error. Please try again later.",
    authentication_error: "Authentication error. Please sign in again.",
    validation_error: "Validation error. Please check your input.",
    not_found: "Page not found.",
    permission_denied: "Permission denied.",
    something_went_wrong: "Something went wrong. Please try again.",
    invalid_email: "Invalid email address",
    invalid_phone: "Invalid phone number",
    weak_password: "Password is too weak",
    password_mismatch: "Passwords do not match",
    email_already_exists: "Email already exists",
    phone_already_exists: "Phone number already exists",
    // Additional common errors
    error: "Error",
    failed_to_load: "Failed to load",
    failed_to_load_room_details: "Failed to load room details",
    missing_fields: "Missing Fields",
    required_fields: "Please fill in all required fields.",
    fill_mandatory_fields: "Please fill in all mandatory fields.",
    select_checkin_checkout: "Please select check-in and check-out dates",
    accept_terms: "Please accept the terms and conditions",
    enter_mpesa_phone: "Please enter your M-Pesa phone number",
    limit_reached: "Limit Reached",
    booking_limit_reached: "You have reached your booking limit. Please upgrade your plan.",
    failed_complete_booking: "Failed to complete booking",
    could_not_fetch_users: "Could not fetch users list.",
    failed_create_user: "Error creating user.",
    login_required: "Login Required",
    please_login: "Please login to continue",
    please_login_subscribe: "Please login to subscribe to a plan",
    please_login_review: "Please login to leave a review",
    write_review_comment: "Please write a review comment",
    failed_load_reviews: "Failed to load reviews",
    failed_submit_review: "Failed to submit review",
    passwords_do_not_match: "Passwords do not match.",
    password_min_length: "Password must be at least 8 characters.",
    link_expired: "Link Expired",
    reset_link_expired: "This reset link is no longer valid. Please request a new one.",
    could_not_send_reset: "Could not send reset link. Check your connection.",
    registration_failed: "Registration Failed",
    something_went_wrong_registration: "Something went wrong.",
    failed_update_profile: "Failed to update profile.",
    location_permission_required: "Permission Required",
    location_access_needed: "Location access is needed for navigation.",
    sync_error: "Sync Error",
    failed_load_assets: "Failed to load assets.",
    action_failed: "Action failed.",
    failed_remove_items: "Failed to remove items"
  },
  success: {
    // Common success messages
    success: "Success",
    account_created_successfully: "Account created successfully!",
    welcome: "Welcome",
    profile_synchronized: "Your profile has been synchronized.",
    subscription_updated: "Subscription updated successfully!",
    subscription_cancelled: "Subscription cancelled successfully",
    review_submitted: "Your review has been submitted",
    image_selected: "Image Selected",
    uploading_to_storage: "Uploading to secure storage...",
    invoice_download: "Invoice Download",
    invoice_generating: "Your professional invoice is being generated. Secure PDF link sent to your registered contact."
  },
  alerts: {
    // Common alert titles and messages
    sign_out: "Sign Out",
    choose_option: "Choose an option:",
    cancel: "Cancel",
    edit: "Edit",
    redirecting_to_edit: "Redirecting to Edit Flow..."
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
    back: "Volver",
    upgrade: "Mejorar",
    close: "Cerrar",
    loading: "Cargando...",
    error: "Error",
    success: "Éxito",
    retry: "Reintentar",
    next: "Siguiente",
    previous: "Anterior",
    done: "Hecho",
    skip: "Omitir"
  },
  auth: {
    welcome_back: "Bienvenido de nuevo",
    sign_in_to_continue: "Inicia sesión para continuar",
    email_address: "Correo Electrónico",
    password: "Contraseña",
    forgot_password: "¿Olvidaste tu contraseña?",
    phone_number: "Número de teléfono",
    get_code: "Obtener Código",
    verify_and_sign_in: "Verificar e Iniciar Sesión",
    change_phone_number: "Cambiar número de teléfono",
    dont_have_account: "¿No tienes una cuenta?",
    sign_up: "Registrarse",
    already_member: "¿Ya eres miembro?",
    are_you_property_manager: "¿Eres un Administrador de Propiedades?",
    manager_login: "Acceso de Administrador",
    guest_login: "Acceso de Invitado",
    switch_to_guest_login: "Cambiar a Acceso de Invitado",
    switch_to_manager_login: "Cambiar a Acceso de Administrador"
  },
  onboarding: {
    welcome: "Bienvenido a AIRBnb",
    start_journey: "Comienza tu viaje hacia el confort premium",
    master_registration_enabled: "Acceso de Registro Maestro Habilitado",
    select_account_type: "Seleccionar tipo de cuenta",
    guest: "Invitado",
    manager: "Administrador",
    first_name: "Nombre",
    last_name: "Apellido",
    business_name: "Nombre del Negocio",
    create_account: "Crear Cuenta",
    complete_profile: "Completa tu perfil",
    add_photo: "Agregar Foto",
    verify_identity: "Verificar Identidad",
    setup_preferences: "Configurar Preferencias"
  },
  errors: {
    network_error: "Error de red. Por favor, verifica tu conexión.",
    server_error: "Error del servidor. Por favor, inténtalo de nuevo más tarde.",
    authentication_error: "Error de autenticación. Por favor, inicia sesión de nuevo.",
    validation_error: "Error de validación. Por favor, revisa tu entrada.",
    not_found: "Página no encontrada.",
    permission_denied: "Permiso denegado.",
    something_went_wrong: "Algo salió mal. Por favor, inténtalo de nuevo."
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
    back: "Retour",
    upgrade: "Mettre à niveau",
    close: "Fermer",
    loading: "Chargement...",
    error: "Erreur",
    success: "Succès",
    retry: "Réessayer",
    next: "Suivant",
    previous: "Précédent",
    done: "Terminé",
    skip: "Ignorer"
  },
  auth: {
    welcome_back: "Bon retour",
    sign_in_to_continue: "Connectez-vous pour continuer",
    email_address: "Adresse E-mail",
    password: "Mot de passe",
    forgot_password: "Mot de passe oublié?",
    phone_number: "Numéro de téléphone",
    get_code: "Obtenir le Code",
    verify_and_sign_in: "Vérifier et Se Connecter",
    change_phone_number: "Changer le numéro de téléphone",
    dont_have_account: "Vous n'avez pas de compte?",
    sign_up: "S'inscrire",
    already_member: "Déjà membre?",
    are_you_property_manager: "Êtes-vous un Gestionnaire de Propriété?",
    manager_login: "Connexion Gestionnaire",
    guest_login: "Connexion Invité",
    switch_to_guest_login: "Basculer vers la Connexion Invité",
    switch_to_manager_login: "Basculer vers la Connexion Gestionnaire"
  },
  onboarding: {
    welcome: "Bienvenue chez AIRBnb",
    start_journey: "Commencez votre voyage vers le confort premium",
    master_registration_enabled: "Accès d'Enregistrement Maître Activé",
    select_account_type: "Sélectionner le type de compte",
    guest: "Invité",
    manager: "Gestionnaire",
    first_name: "Prénom",
    last_name: "Nom",
    business_name: "Nom de l'Entreprise",
    create_account: "Créer un Compte",
    complete_profile: "Complétez votre profil",
    add_photo: "Ajouter une Photo",
    verify_identity: "Vérifier l'Identité",
    setup_preferences: "Configurer les Préférences"
  },
  errors: {
    network_error: "Erreur réseau. Veuillez vérifier votre connexion.",
    server_error: "Erreur serveur. Veuillez réessayer plus tard.",
    authentication_error: "Erreur d'authentification. Veuillez vous reconnecter.",
    validation_error: "Erreur de validation. Veuillez vérifier votre saisie.",
    not_found: "Page non trouvée.",
    permission_denied: "Permission refusée.",
    something_went_wrong: "Une erreur s'est produite. Veuillez réessayer."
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
    back: "返回",
    upgrade: "升级",
    close: "关闭",
    loading: "加载中...",
    error: "错误",
    success: "成功",
    retry: "重试",
    next: "下一步",
    previous: "上一步",
    done: "完成",
    skip: "跳过"
  },
  auth: {
    welcome_back: "欢迎回来",
    sign_in_to_continue: "登录以继续",
    email_address: "邮箱地址",
    password: "密码",
    forgot_password: "忘记密码？",
    phone_number: "电话号码",
    get_code: "获取验证码",
    verify_and_sign_in: "验证并登录",
    change_phone_number: "更改电话号码",
    dont_have_account: "没有账户？",
    sign_up: "注册",
    already_member: "已经是会员？",
    are_you_property_manager: "您是物业经理吗？",
    manager_login: "管理员登录",
    guest_login: "客人登录",
    switch_to_guest_login: "切换到客人登录",
    switch_to_manager_login: "切换到管理员登录"
  },
  onboarding: {
    welcome: "欢迎来到AIRBnb",
    start_journey: "开始您的优质舒适之旅",
    master_registration_enabled: "主注册访问已启用",
    select_account_type: "选择账户类型",
    guest: "客人",
    manager: "管理员",
    first_name: "名字",
    last_name: "姓氏",
    business_name: "企业名称",
    create_account: "创建账户",
    complete_profile: "完善您的资料",
    add_photo: "添加照片",
    verify_identity: "验证身份",
    setup_preferences: "设置偏好"
  },
  errors: {
    network_error: "网络错误。请检查您的连接。",
    server_error: "服务器错误。请稍后重试。",
    authentication_error: "身份验证错误。请重新登录。",
    validation_error: "验证错误。请检查您的输入。",
    not_found: "页面未找到。",
    permission_denied: "权限被拒绝。",
    something_went_wrong: "出了点问题。请重试。"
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
    back: "Zurück",
    upgrade: "Upgrade",
    close: "Schließen",
    loading: "Laden...",
    error: "Fehler",
    success: "Erfolg",
    retry: "Wiederholen",
    next: "Weiter",
    previous: "Zurück",
    done: "Fertig",
    skip: "Überspringen"
  },
  auth: {
    welcome_back: "Willkommen zurück",
    sign_in_to_continue: "Anmelden um fortzufahren",
    email_address: "E-Mail-Adresse",
    password: "Passwort",
    forgot_password: "Passwort vergessen?",
    phone_number: "Telefonnummer",
    get_code: "Code erhalten",
    verify_and_sign_in: "Verifizieren & Anmelden",
    change_phone_number: "Telefonnummer ändern",
    dont_have_account: "Haben Sie kein Konto?",
    sign_up: "Registrieren",
    already_member: "Bereits Mitglied?",
    are_you_property_manager: "Sind Sie ein Immobilienmanager?",
    manager_login: "Manager-Login",
    guest_login: "Gast-Login",
    switch_to_guest_login: "Zu Gast-Login wechseln",
    switch_to_manager_login: "Zu Manager-Login wechseln"
  },
  onboarding: {
    welcome: "Willkommen bei AIRBnb",
    start_journey: "Beginnen Sie Ihre Reise in den Premium-Komfort",
    master_registration_enabled: "Master-Registrierung aktiviert",
    select_account_type: "Kontotyp auswählen",
    guest: "Gast",
    manager: "Manager",
    first_name: "Vorname",
    last_name: "Nachname",
    business_name: "Unternehmensname",
    create_account: "Konto erstellen",
    complete_profile: "Profil vervollständigen",
    add_photo: "Foto hinzufügen",
    verify_identity: "Identität verifizieren",
    setup_preferences: "Präferenzen einrichten"
  },
  errors: {
    network_error: "Netzwerkfehler. Bitte überprüfen Sie Ihre Verbindung.",
    server_error: "Serverfehler. Bitte versuchen Sie es später erneut.",
    authentication_error: "Authentifizierungsfehler. Bitte melden Sie sich erneut an.",
    validation_error: "Validierungsfehler. Bitte überprüfen Sie Ihre Eingabe.",
    not_found: "Seite nicht gefunden.",
    permission_denied: "Zugriff verweigert.",
    something_went_wrong: "Etwas ist schief gelaufen. Bitte versuchen Sie es erneut."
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
    back: "戻る",
    upgrade: "アップグレード",
    close: "閉じる",
    loading: "読み込み中...",
    error: "エラー",
    success: "成功",
    retry: "再試行",
    next: "次へ",
    previous: "前へ",
    done: "完了",
    skip: "スキップ"
  },
  auth: {
    welcome_back: "おかえりなさい",
    sign_in_to_continue: "続行するにはログインしてください",
    email_address: "メールアドレス",
    password: "パスワード",
    forgot_password: "パスワードをお忘れですか？",
    phone_number: "電話番号",
    get_code: "コードを取得",
    verify_and_sign_in: "認証してログイン",
    change_phone_number: "電話番号を変更",
    dont_have_account: "アカウントをお持ちでない方",
    sign_up: "サインアップ",
    already_member: "すでに会員の方",
    are_you_property_manager: "プロパティマネージャーですか？",
    manager_login: "マネージャーログイン",
    guest_login: "ゲストログイン",
    switch_to_guest_login: "ゲストログインに切り替え",
    switch_to_manager_login: "マネージャーログインに切り替え"
  },
  onboarding: {
    welcome: "AIRBnbへようこそ",
    start_journey: "プレミアムな快適さの旅を始めましょう",
    master_registration_enabled: "マスターレジストレーションが有効",
    select_account_type: "アカウントタイプを選択",
    guest: "ゲスト",
    manager: "マネージャー",
    first_name: "名",
    last_name: "姓",
    business_name: "ビジネス名",
    create_account: "アカウント作成",
    complete_profile: "プロフィールを完成",
    add_photo: "写真を追加",
    verify_identity: "身元確認",
    setup_preferences: "設定をセットアップ"
  },
  errors: {
    network_error: "ネットワークエラー。接続を確認してください。",
    server_error: "サーバーエラー。後でもう一度お試しください。",
    authentication_error: "認証エラー。再度ログインしてください。",
    validation_error: "検証エラー。入力を確認してください。",
    not_found: "ページが見つかりません。",
    permission_denied: "アクセスが拒否されました。",
    something_went_wrong: "問題が発生しました。もう一度お試しください。"
  }
};

const translations: Record<LanguageCode, any> = { en, es, fr, zh, de, ja };

const exchangeRates: Record<CurrencyCode, number> = {
  'USD': 1.0,
  'EUR': 0.92,
  'KES': 130.0,
  'JPY': 150.0,
  'GBP': 0.79,
  'CNY': 7.2,
  'AUD': 1.5,
  'BRL': 5.0,
  'BGN': 1.8,
  'CAD': 1.35,
  'CLP': 950,
  'COP': 4000,
  'CRC': 520,
  'CZK': 23,
  'DKK': 6.8,
  'EGP': 30,
  'AED': 3.67,
  'GHS': 12,
  'HKD': 7.8,
  'HUF': 350,
  'INR': 83,
  'IDR': 15000,
  'ILS': 3.7,
  'KZT': 450,
  'MYR': 4.5,
  'MXN': 18,
  'MAD': 10,
  'TWD': 32,
  'NZD': 1.6,
  'NOK': 10.5,
  'PEN': 3.8,
  'PHP': 56,
  'PLN': 4.0,
  'QAR': 3.64,
  'RON': 4.5,
  'SAR': 3.75,
  'SGD': 1.35,
  'ZAR': 18,
  'KRW': 1300,
  'SEK': 10.5,
  'CHF': 0.9,
  'THB': 36,
  'TRY': 30,
  'UGX': 3700,
  'UAH': 38,
  'UYU': 40,
  'VND': 23000
};

const currencySymbols: Record<CurrencyCode, string> = {
  'USD': '$', 'EUR': '€', 'KES': 'KSh', 'JPY': '¥', 'GBP': '£', 'CNY': '¥',
  'AUD': '$', 'BRL': 'R$', 'BGN': 'лв.', 'CAD': '$', 'CLP': '$', 'COP': '$', 'CRC': '₡', 'CZK': 'Kč', 'DKK': 'kr', 'EGP': 'ج.م', 'AED': 'ﺩ.ﺇ', 'GHS': 'GH₵', 'HKD': '$', 'HUF': 'Ft', 'INR': '₹', 'IDR': 'Rp', 'ILS': '₪', 'KZT': '₸', 'MYR': 'RM', 'MXN': '$', 'MAD': 'DH', 'TWD': '$', 'NZD': '$', 'NOK': 'kr', 'PEN': 'S/', 'PHP': '₱', 'PLN': 'zł', 'QAR': 'ر.ق', 'RON': 'lei', 'SAR': 'SR', 'SGD': '$', 'ZAR': 'R', 'KRW': '₩', 'SEK': 'kr', 'CHF': 'CHF', 'THB': '฿', 'TRY': '₺', 'UGX': 'USh', 'UAH': '₴', 'UYU': '$U', 'VND': '₫'
};

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLang = await AsyncStorage.getItem('bnb_mobile_lang') as LanguageCode;
        if (savedLang) {
          setLang(savedLang);
        }
      } catch (error) {
        console.error('Error loading language from storage:', error);
      }
    };
    loadLanguage();
  }, []);

  useEffect(() => {
    const loadCurrency = async () => {
      try {
        const savedCurrency = await AsyncStorage.getItem('bnb_mobile_currency') as CurrencyCode;
        if (savedCurrency) {
          setCurrency(savedCurrency);
        }
      } catch (error) {
        console.error('Error loading currency from storage:', error);
      }
    };
    loadCurrency();
  }, []);

  const changeLanguage = useCallback(async (newLang: LanguageCode) => {
    setLang(newLang);
    try {
      await AsyncStorage.setItem('bnb_mobile_lang', newLang);
    } catch (error) {
      console.error('Error saving language to storage:', error);
    }
  }, []);

  const changeCurrency = useCallback(async (newCurrency: CurrencyCode) => {
    setCurrency(newCurrency);
    try {
      await AsyncStorage.setItem('bnb_mobile_currency', newCurrency);
    } catch (error) {
      console.error('Error saving currency to storage:', error);
    }
  }, []);

  const formatPrice = useCallback((amount: number, fromCurrency: string = 'USD') => {
    const fromRate = exchangeRates[fromCurrency as CurrencyCode] || 1.0;
    const toRate = exchangeRates[currency] || 1.0;
    const converted = (amount / fromRate) * toRate;
    return `${currencySymbols[currency]}${converted.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }, [currency]);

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

  return (
    <TranslationContext.Provider value={{ t, lang, changeLanguage, currency, changeCurrency, formatPrice }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) throw new Error('useTranslation must be used within a TranslationProvider');
  return context;
};
