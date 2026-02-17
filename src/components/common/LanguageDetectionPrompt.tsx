'use client';

import React from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { LanguageCode } from '@/utils/localeDetection';
import { Globe, X, Check, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

export const LanguageDetectionPrompt = () => {
  const { showPrompt, detectedLang, t, confirmLanguage, dismissPrompt } = useTranslation();

  if (!showPrompt || !detectedLang) return null;

  const langNames: Record<LanguageCode, string> = {
    en: "English",
    es: "Español",
    fr: "Français",
    zh: "中文",
    de: "Deutsch",
    ja: "日本語"
  };

  const detectedName = langNames[detectedLang] || detectedLang;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] w-[calc(100%-2rem)] max-w-xl animate-in slide-in-from-bottom-8 duration-700">
      <div className="glass-panel p-8 rounded-[40px] border-bnb-accent/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-bnb-accent/10 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
          <div className="w-16 h-16 rounded-2xl bg-bnb-accent/10 flex items-center justify-center text-bnb-accent shrink-0">
            <Globe size={32} className="animate-pulse" />
          </div>

          <div className="flex-1 space-y-2">
            <h4 className="text-xl font-black text-bnb-cream tracking-tight leading-none">
              {t('prompt.detected', { langName: detectedName })}
            </h4>
            <p className="text-bnb-silver/60 text-sm font-medium">
              {t('prompt.question', { langName: detectedName })}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Button
              onClick={confirmLanguage}
              className="btn-primary h-12 px-8 text-[10px] font-black uppercase tracking-widest whitespace-nowrap"
            >
              <Check size={14} className="mr-2" /> {t('prompt.keep', { langName: detectedName })}
            </Button>
            <Button
              variant="glass"
              onClick={dismissPrompt}
              className="h-12 px-8 text-[10px] font-black uppercase tracking-widest whitespace-nowrap border-white/5"
            >
              {t('prompt.switch')} <ArrowRight size={14} className="ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
