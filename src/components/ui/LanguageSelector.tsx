'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { clsx } from 'clsx';

const languageOptions = [
  { code: 'en' as const, name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es' as const, name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr' as const, name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'zh' as const, name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'de' as const, name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'ja' as const, name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'sw' as const, name: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪' },
];

interface LanguageSelectorProps {
  variant?: 'footer' | 'admin' | 'default';
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const LanguageSelector = ({ isOpen, onToggle, onClose, variant = 'default' }: LanguageSelectorProps) => {
  const { lang, changeLanguage, t } = useTranslation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleLanguageSelect = (newLang: typeof lang) => {
    changeLanguage(newLang);
    onClose();
  };

  const currentLanguage = languageOptions.find(l => l.code === lang);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={onToggle}
        className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group font-black text-[10px] uppercase tracking-widest text-bnb-text-secondary"
        aria-label={t('common.language')} suppressHydrationWarning
      >
        <Globe size={14} className="text-bnb-accent" />
        <span>{currentLanguage?.code.toUpperCase() || 'EN'}</span>
        <ChevronDown
          size={14}
          className={clsx(
            "transition-transform",
            isOpen ? "rotate-180" : ""
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute bottom-full mb-2 right-0 w-64 bg-bnb-dark/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl z-50">
          <div className="p-4">
            <h3 className="text-sm font-bold text-bnb-cream mb-3 uppercase tracking-wider">
              {t('common.select_language')}
            </h3>
            <div className="space-y-1">
              {languageOptions.map((option) => (
                <button
                  key={option.code}
                  onClick={() => handleLanguageSelect(option.code)}
                  className={clsx(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all hover:bg-white/5",
                    lang === option.code
                      ? "bg-bnb-accent/20 text-bnb-accent"
                      : "text-bnb-text-primary hover:text-bnb-cream"
                  )}
                >
                  <span className="text-lg">{option.flag}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{option.name}</div>
                    <div className="text-xs opacity-60">{option.nativeName}</div>
                  </div>
                  {lang === option.code && (
                    <div className="w-2 h-2 bg-bnb-accent rounded-full" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
