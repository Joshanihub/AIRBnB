'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

interface LanguageSwitcherProps {
  currentLanguage: string;
  onLanguageChange: (languageCode: string) => void;
  showFlag?: boolean;
  showNativeName?: boolean;
  compact?: boolean;
  className?: string;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  currentLanguage,
  onLanguageChange,
  showFlag = true,
  showNativeName = true,
  compact = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Default supported languages
  const defaultLanguages: Language[] = useMemo(() => [
    { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
    { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
    { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
    { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' }
  ], []);

  useEffect(() => {
    const loadLanguages = async () => {
      try {
        // Use default languages for now - in a real app, this would fetch from API
        setLanguages(defaultLanguages);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load languages:', error);
        setIsLoading(false);
      }
    };

    loadLanguages();
  }, [defaultLanguages]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getFlagForLanguage = (languageCode: string): string => {
    const flagMap: Record<string, string> = {
      'en': '🇺🇸',
      'es': '🇪🇸',
      'fr': '🇫🇷',
      'de': '🇩🇪',
      'it': '🇮🇹',
      'pt': '🇵🇹',
      'zh': '🇨🇳',
      'ja': '🇯🇵',
      'ko': '🇰🇷',
      'ar': '🇸🇦',
      'ru': '🇷🇺',
      'hi': '🇮🇳',
      'th': '🇹🇭',
      'vi': '🇻🇳',
      'tr': '🇹🇷',
      'pl': '🇵🇱',
      'nl': '🇳🇱',
      'sv': '🇸🇪',
      'no': '🇳🇴',
      'da': '🇩🇰',
      'fi': '🇫🇮'
    };
    return flagMap[languageCode] || '🌐';
  };

  const getCurrentLanguage = (): Language => {
    return languages.find(lang => lang.code === currentLanguage) || languages[0] || defaultLanguages[0];
  };

  const handleLanguageSelect = (languageCode: string) => {
    onLanguageChange(languageCode);
    setIsOpen(false);
    
    // Store preference in localStorage
    localStorage.setItem('preferred-language', languageCode);
    
    // Trigger page reload for full language change
    // In a real app, this would trigger a re-render with translated content
    window.dispatchEvent(new CustomEvent('languageChange', { detail: { language: languageCode } }));
  };

  const currentLang = getCurrentLanguage();

  if (isLoading) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className={`relative ${className}`} ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Select language"
        >
          {showFlag && <span className="text-lg">{currentLang.flag}</span>}
          <span className="text-sm font-medium text-gray-700">
            {showNativeName ? currentLang.nativeName : currentLang.code.toUpperCase()}
          </span>
          <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-80 overflow-y-auto">
            <div className="py-2">
              {languages.map((language) => (
                <button
                  key={language.code}
                  onClick={() => handleLanguageSelect(language.code)}
                  className="w-full flex items-center space-x-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left"
                >
                  {showFlag && <span className="text-lg">{language.flag}</span>}
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{language.name}</div>
                    {showNativeName && (
                      <div className="text-xs text-gray-500">{language.nativeName}</div>
                    )}
                  </div>
                  {language.code === currentLanguage && (
                    <Check className="w-4 h-4 text-info-dark" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
        aria-label="Select language"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Globe className="w-5 h-5 text-gray-600" />
        {showFlag && <span className="text-xl">{currentLang.flag}</span>}
        <div className="text-left">
          <div className="text-sm font-medium text-gray-900">
            {showNativeName ? currentLang.nativeName : currentLang.name}
          </div>
          <div className="text-xs text-gray-500">{currentLang.code.toUpperCase()}</div>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Select Language</h3>
            <p className="text-xs text-gray-500 mt-1">Choose your preferred language</p>
          </div>
          
          <div className="py-2" role="listbox">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
                role="option"
                aria-selected={language.code === currentLanguage}
              >
                {showFlag && <span className="text-2xl">{language.flag}</span>}
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{language.name}</div>
                  {showNativeName && (
                    <div className="text-xs text-gray-500">{language.nativeName}</div>
                  )}
                </div>
                {language.code === currentLanguage && (
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-info-dark font-medium">Current</span>
                    <Check className="w-4 h-4 text-info-dark" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="border-t border-gray-200 p-4">
            <div className="text-xs text-gray-500">
              <p>💡 Translation powered by AI</p>
              <p className="mt-1">Some content may remain in its original language to preserve accuracy</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageSwitcher;
