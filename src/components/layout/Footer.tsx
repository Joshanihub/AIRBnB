'use client';

import Link from 'next/link';
import {
  Globe,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  ChevronRight,
  Mail,
  ArrowUp
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { clsx } from 'clsx';
import { useState, useEffect } from 'react';
import { CurrencySelector } from '@/components/ui/CurrencySelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';
import { MobileFooter } from './MobileFooter';

export const Footer = () => {
  const { t, lang, changeLanguage } = useTranslation();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [currencySelectorOpen, setCurrencySelectorOpen] = useState(false);
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Render mobile footer on mobile devices
  if (isMobile) {
    return <MobileFooter />;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubscribing(true);
    // TODO: Implement newsletter subscription
    setTimeout(() => {
      setIsSubscribing(false);
      setEmail('');
    }, 1000);
  };

  const footerSections = [
    {
      title: t('footer.platform'),
      links: [
        { name: t('footer.global_discovery'), href: "/rooms" },
        { name: t('footer.curated_experiences'), href: "/experiences" },
        { name: t('footer.smart_intelligence'), href: "/pricing" },
        { name: t('footer.business_stays'), href: "/rooms?category=work" },
        { name: t('footer.eco_friendly'), href: "/eco" },
      ]
    },
    {
      title: t('footer.hosting_solutions'),
      links: [
        { name: t('footer.airbnb_your_home'), href: "/become-owner" },
        { name: t('footer.airbnb_your_experience'), href: "/experiences" },
        { name: t('footer.airbnb_your_service'), href: "/services" },
        { name: t('footer.aircover_hosts'), href: "/aircover" },
        { name: t('footer.earnings_payouts'), href: "/host/earnings" },
        { name: t('footer.cohost_management'), href: "/host/cohost" },
        { name: t('footer.host_bookings'), href: "/host/bookings" },
        { name: t('footer.hosting_resources'), href: "/become-owner" },
        { name: t('footer.community_forum'), href: "/chat" },
        { name: t('footer.hosting_responsibly'), href: "/about" },
      ]
    },
    {
      title: t('footer.support_legal'),
      links: [
        { name: t('footer.help_center'), href: "/faq" },
        { name: "How It Works", href: "/how-it-works" },
        { name: "Getting Started", href: "/help/getting-started" },
        { name: "Safety & Security", href: "/help/safety-security" },
        { name: "Cancellation Policy", href: "/help/cancellation-policy" },
        { name: "Reviews Guide", href: "/help/reviews-guide" },
        { name: t('footer.safety_issue'), href: "/support/emergency" },
        { name: t('footer.aircover'), href: "/aircover" },
        { name: t('footer.anti_discrimination'), href: "/anti-discrimination" },
        { name: t('footer.disability_support'), href: "/accessibility" },
        { name: "Terms & Conditions", href: "/legal/terms" },
        { name: "Privacy Policy", href: "/legal/privacy" },
        { name: t('footer.report_concern'), href: "/support" },
      ]
    },
    {
      title: t('footer.company'),
      links: [
        { name: "About Us", href: "/about" },
        { name: "Newsroom", href: "/newsroom" },
        { name: "Careers", href: "/careers" },
        { name: "Press", href: "/press" },
        { name: "Investors", href: "/about" },
        { name: t('footer.gift_cards'), href: "/gift-cards" },
        { name: t('footer.emergency_stays'), href: "/support/emergency" },
        { name: "Sustainability", href: "/eco" },
        { name: "Trust & Safety", href: "/security" },
        { name: "Disputes & Resolutions", href: "/disputes" },
      ]
    }
  ];

  const socialLinks = [
    { name: 'Instagram', icon: <Instagram size={18} />, href: '#' },
    { name: 'Twitter', icon: <Twitter size={18} />, href: '#' },
    { name: 'Facebook', icon: <Facebook size={18} />, href: '#' },
    { name: 'Youtube', icon: <Youtube size={18} />, href: '#' },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="footer" className="relative bg-bnb-dark border-t border-bnb-gray-200 pt-24 pb-12 overflow-hidden">
      {/* Visual Depth Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-bnb-accent/30 to-transparent" />
      <div className="absolute -bottom-48 -right-48 w-[600px] h-[600px] bg-bnb-accent/[0.03] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-48 -left-48 w-[400px] h-[400px] bg-bnb-accent/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10">

        {/* Top CTA Section: Newsletter & Brand Hook */}
        <div className="grid lg:grid-cols-12 gap-12 pb-24 border-b border-white/5 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-bnb-accent/10 border border-bnb-accent/20 text-bnb-accent text-[10px] font-black uppercase tracking-[0.2em]">
              <Zap size={14} className="fill-bnb-accent" aria-hidden="true" />
              {t('landing.join_movement')}
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-bnb-cream tracking-tighter leading-[0.9]">
              {t('landing.stay_smart')} <br />
              <span className="text-bnb-silver/40">{t('landing.travel_purpose')}</span>
            </h2>
            <p className="text-bnb-silver/60 text-lg max-w-xl font-medium">
              {t('landing.subscribe_alerts')}
            </p>
          </div>
          <div className="lg:col-span-5">
            <form onSubmit={handleSubscribe} className="relative">
              <div className="glass-panel rounded-[32px] border-white/10 flex items-center group focus-within:border-bnb-accent/50 transition-all duration-500 shadow-2xl bg-white/[0.02] relative overflow-hidden">
                <div className="pl-6 text-bnb-silver/40 group-focus-within:text-bnb-accent transition-colors">
                  <Mail size={20} aria-hidden="true" />
                </div>
                <div className="flex-1 flex items-center">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('landing.enter_email')}
                    className="flex-1 bg-transparent px-4 py-5 text-sm font-bold text-bnb-cream outline-none placeholder:text-bnb-silver/20"
                    aria-label={t('login.email_address')}
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubscribing}
                    className="bg-bnb-accent hover:bg-bnb-accent/90 text-white px-3 py-2 rounded-[12px] font-black text-xs uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-bnb-accent/20 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap mr-2 ml-2"
                    aria-label={t('landing.subscribe')}
                  >
                    {isSubscribing ? t('common.processing') : t('landing.subscribe')}
                  </button>
                </div>
              </div>
              <p className="mt-4 text-[10px] text-bnb-silver/30 font-bold uppercase tracking-widest text-center lg:text-left px-4">
                {t('landing.zero_spam')}
              </p>
            </form>
          </div>
        </div>

        {/* Main Footer Content: Brand + Link Sections */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 py-16 border-b border-white/5">
          {/* Brand Identity Column */}
          <div className="col-span-2 space-y-10">
            <div className="space-y-6">
              <Link href="/" className="flex items-center gap-4 group w-fit" aria-label="AIRBnb Home">
                <div className="w-14 h-14 bg-bnb-accent rounded-[20px] flex items-center justify-center shadow-2xl shadow-bnb-accent/30 group-hover:rotate-6 transition-transform duration-500">
                  <span className="text-bnb-cream text-3xl font-black italic">A</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-black text-4xl tracking-tighter text-bnb-cream leading-none">
                    AIRBnb
                  </span>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-bnb-accent mt-1">
                    {t('landing.global_os')}
                  </p>
                </div>
              </Link>
              <p className="text-bnb-silver/40 text-base leading-relaxed max-w-sm font-medium">
                {t('landing.subtitle')}
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <p className="text-[10px] font-black text-bnb-cream uppercase tracking-[0.2em]">
                {t('landing.connect_community')}
              </p>
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    aria-label={`${t('landing.social_media')}: ${social.name}`}
                    className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-bnb-silver/40 hover:text-bnb-accent hover:border-bnb-accent/30 hover:bg-bnb-accent/5 transition-all duration-500 group"
                  >
                    <span className="group-hover:scale-110 transition-transform">{social.icon}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Link Sections */}
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-8">
              <h4 className="text-[11px] font-black text-bnb-cream uppercase tracking-[0.2em] relative w-fit">
                {section.title}
                <span className="absolute -bottom-2 left-0 w-4 h-[2px] bg-bnb-accent" />
              </h4>
              <ul className="space-y-5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[13px] font-bold text-bnb-silver/40 hover:text-bnb-accent transition-all flex items-center gap-2 group w-fit"
                    >
                      <span className="group-hover:translate-x-1 transition-transform duration-300">{link.name}</span>
                      <ChevronRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-bnb-accent" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer Bottom: Trust & Global Controls */}
        <div className="pt-12 flex flex-col lg:flex-row items-center justify-between gap-12">

          <div className="flex flex-col md:flex-row items-center gap-8 lg:gap-12">
            <div className="flex flex-col gap-1 items-center md:items-start">
              <p className="text-[10px] font-black text-bnb-silver/20 uppercase tracking-[0.3em]">
                {t('landing.copyright', { year: new Date().getFullYear() })}
              </p>
              <p className="text-[9px] font-bold text-bnb-silver/10 uppercase tracking-widest">
                {t('landing.tagline_footer')}
              </p>
            </div>

            <div className="h-8 w-[1px] bg-white/5 hidden md:block" aria-hidden="true" />

            <div className="flex items-center gap-6 opacity-40 hover:opacity-100 transition-opacity">
               <ShieldCheck size={20} className="text-green-400" aria-hidden="true" />
               <div className="text-[10px] font-black text-bnb-silver/60 uppercase tracking-[0.2em] flex flex-col">
                  <span>{t('landing.pci_compliant')}</span>
                  <span className="text-green-400/60 font-bold">{t('landing.encrypted')}</span>
               </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <CurrencySelector isOpen={currencySelectorOpen} onToggle={() => setCurrencySelectorOpen(!currencySelectorOpen)} onClose={() => setCurrencySelectorOpen(false)} />

            <LanguageSelector isOpen={languageSelectorOpen} onToggle={() => setLanguageSelectorOpen(!languageSelectorOpen)} onClose={() => setLanguageSelectorOpen(false)} />

            <button
              onClick={scrollToTop}
              className="w-12 h-12 rounded-2xl bg-bnb-accent/10 border border-bnb-accent/20 flex items-center justify-center text-bnb-accent hover:bg-bnb-accent hover:text-white transition-all group"
              aria-label={t('landing.back_to_top')}
            >
              <ArrowUp size={20} className="group-hover:-translate-y-1 transition-transform" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Global Compliance & Payment Partners Row */}
        <div className="mt-16 flex flex-wrap justify-center items-center gap-12 opacity-10 filter grayscale contrast-200" role="img" aria-label={t('landing.payment_partners')}>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-bnb-silver">VISA</span>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-bnb-silver">MASTERCARD</span>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-bnb-silver">MPESA</span>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-bnb-silver">AMEX</span>
            <span className="text-xs font-black uppercase tracking-[0.4em] text-bnb-silver">STRIPE</span>
        </div>

        {/* Bottom bar: copyright + language/currency + privacy */}
        <div className="border-t border-white/5 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-3 text-[12px] text-bnb-silver/40">
            <span>© {new Date().getFullYear()} AIRBnb, Inc.</span>
            <span className="text-bnb-silver/20">·</span>
            <Link href="/legal/privacy" className="hover:text-bnb-silver transition-colors">{t('footer.privacy')}</Link>
            <span className="text-bnb-silver/20">·</span>
            <Link href="/legal/terms" className="hover:text-bnb-silver transition-colors">{t('footer.cancellation')}</Link>
            <span className="text-bnb-silver/20">·</span>
            <Link href="/legal/privacy" className="hover:text-bnb-silver transition-colors">{t('footer.your_privacy_choices')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};