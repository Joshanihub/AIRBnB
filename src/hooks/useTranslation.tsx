'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './useAuth';

export type LanguageCode = 'en' | 'es' | 'fr' | 'zh' | 'de' | 'ja';
export type CurrencyCode = 'USD' | 'EUR' | 'KES' | 'JPY' | 'GBP' | 'CNY';

interface TranslationContextType {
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
  if (context === undefined) throw new Error('useTranslation must be used within a TranslationProvider');
  return context;
};
