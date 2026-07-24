'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp, Globe, ShieldCheck, Zap, ArrowUp, Mail, Instagram, Twitter, Facebook, Youtube } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { CurrencySelector } from '@/components/ui/CurrencySelector';
import { LanguageSelector } from '@/components/ui/LanguageSelector';

interface FooterSection {
  title: string;
  links: { name: string; href: string }[];
}

export function MobileFooter() {
  const { t } = useTranslation();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [currencySelectorOpen, setCurrencySelectorOpen] = useState(false);
  const [languageSelectorOpen, setLanguageSelectorOpen] = useState(false);

  const footerSections: FooterSection[] = [
    {
      title: t('footer.platform'),
      links: [
        { name: t('footer.global_discovery'), href: '/rooms' },
        { name: t('footer.curated_experiences'), href: '/experiences' },
        { name: t('footer.smart_intelligence'), href: '/pricing' },
        { name: t('footer.eco_friendly'), href: '/eco' },
      ]
    },
    {
      title: t('footer.hosting_solutions'),
      links: [
        { name: t('footer.hearth_your_home'), href: '/become-owner' },
        { name: t('footer.aircover_hosts'), href: '/aircover' },
        { name: t('footer.earnings_payouts'), href: '/host/earnings' },
        { name: t('footer.cohost_management'), href: '/host/cohost' },
      ]
    },
    {
      title: t('footer.support_legal'),
      links: [
        { name: t('footer.help_center'), href: '/faq' },
        { name: t('footer.how_it_works'), href: '/how-it-works' },
        { name: t('footer.getting_started'), href: '/help/getting-started' },
        { name: t('footer.safety_security'), href: '/help/safety-security' },
        { name: t('footer.cancellation_policy'), href: '/help/cancellation-policy' },
        { name: t('footer.reviews_guide'), href: '/help/reviews-guide' },
        { name: t('footer.safety_issue'), href: '/support/emergency' },
        { name: t('footer.anti_discrimination'), href: '/anti-discrimination' },
      ]
    },
    {
      title: t('footer.company'),
      links: [
        { name: t('footer.newsroom'), href: '/newsroom' },
        { name: t('footer.careers'), href: '/careers' },
        { name: t('footer.sustainability'), href: '/eco' },
        { name: t('footer.press'), href: '/press' },
      ]
    }
  ];

  const socialLinks = [
    { name: 'Instagram', icon: Instagram, href: '#' },
    { name: 'Twitter', icon: Twitter, href: '#' },
    { name: 'Facebook', icon: Facebook, href: '#' },
    { name: 'Youtube', icon: Youtube, href: '#' },
  ];

  const toggleSection = (title: string) => {
    setExpandedSection(expandedSection === title ? null : title);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubscribing(true);
    setTimeout(() => {
      setIsSubscribing(false);
      setEmail('');
    }, 1000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="md:hidden bg-bnb-dark border-t border-bnb-gray-200 pb-24">
      {/* Newsletter Section */}
      <div className="p-6 border-b border-bnb-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-bnb-accent fill-bnb-accent" />
          <span className="text-[10px] font-black text-bnb-accent uppercase tracking-widest">
            {t('landing.join_movement')}
          </span>
        </div>
        <h3 className="text-xl font-bold text-bnb-cream mb-2">
          {t('landing.stay_smart')}
        </h3>
        <p className="text-sm text-bnb-silver/60 mb-4">
          {t('landing.subscribe_alerts')}
        </p>
        <form onSubmit={handleSubscribe} className="relative">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('landing.enter_email')}
            className="mobile-input pr-24"
            required
          />
          <button
            type="submit"
            disabled={isSubscribing}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-bnb-accent text-white px-4 py-2 rounded-xl text-xs font-bold"
          >
            {isSubscribing ? '...' : t('footer.join')}
          </button>
        </form>
      </div>

      {/* Collapsible Sections */}
      <div className="divide-y divide-white/5">
        {footerSections.map((section) => (
          <div key={section.title}>
            <button
              onClick={() => toggleSection(section.title)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <span className="text-sm font-bold text-bnb-cream uppercase tracking-wider">
                {section.title}
              </span>
              {expandedSection === section.title ? (
                <ChevronUp className="w-4 h-4 text-bnb-silver/60" />
              ) : (
                <ChevronDown className="w-4 h-4 text-bnb-silver/60" />
              )}
            </button>
            <AnimatePresence>
              {expandedSection === section.title && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-3">
                    {section.links.map((link) => (
                      <Link
                        key={link.name}
                        href={link.href}
                        className="block text-sm text-bnb-silver/60 hover:text-bnb-accent transition-colors"
                      >
                        {link.name}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Social Links */}
      <div className="p-6 border-t border-white/5">
        <p className="text-[10px] font-black text-bnb-cream uppercase tracking-[0.2em] mb-4">
          {t('landing.connect_community')}
        </p>
        <div className="flex items-center gap-3">
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.href}
              className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-bnb-silver/60 hover:text-bnb-accent hover:bg-bnb-accent/10 transition-all"
            >
              <social.icon className="w-5 h-5" />
            </a>
          ))}
        </div>
      </div>

      {/* Language & Currency */}
      <div className="px-6 py-4 border-t border-white/5">
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 text-sm text-bnb-silver/60">
            <Globe className="w-4 h-4" />
            <span>English (US)</span>
          </button>
          <span className="text-white/45">·</span>
          <button className="text-sm text-bnb-silver/60">USD</button>
        </div>
      </div>

      {/* Trust Badge */}
      <div className="px-6 py-4 border-t border-white/5">
        <div className="flex items-center gap-3 opacity-60">
          <ShieldCheck className="w-5 h-5 text-success" />
          <div className="text-[10px] font-bold text-bnb-silver/60 uppercase tracking-wider">
            <span>{t('landing.pci_compliant')}</span>
            <span className="text-success/60 block">{t('landing.encrypted')}</span>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="px-6 py-4 border-t border-white/5">
        <div className="flex flex-wrap gap-4 opacity-30">
          {['VISA', 'MC', 'MPESA', 'AMEX'].map((method) => (
            <span key={method} className="text-[10px] font-black tracking-widest text-bnb-silver">
              {method}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-6 py-4 border-t border-white/5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-bnb-silver/40">
            <span>© {new Date().getFullYear()}</span>
            <Link href="/" className="font-bold text-bnb-cream">Hearth</Link>
            <span>·</span>
            <Link href="/legal/privacy">{t('footer.privacy')}</Link>
            <span>·</span>
            <Link href="/legal/terms">{t('footer.cancellation')}</Link>
          </div>

          <button
            onClick={scrollToTop}
            className="w-10 h-10 rounded-xl bg-bnb-accent/10 border border-bnb-accent/20 flex items-center justify-center text-bnb-accent"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}