'use client';

import React, { useState, useEffect } from 'react';
import { translationService, TranslationRequest, TranslationResponse, LanguageInfo } from '@/services/translation.service';

interface TranslationComponentProps {
  text?: string;
  onTranslation?: (translation: TranslationResponse) => void;
  showLanguageSelector?: boolean;
  className?: string;
}

export const TranslationComponent: React.FC<TranslationComponentProps> = ({
  text: initialText = '',
  onTranslation,
  showLanguageSelector = true,
  className = ''
}) => {
  const [text, setText] = useState(initialText);
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('es');
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);

  useEffect(() => {
    loadSupportedLanguages();
  }, []);

  const loadSupportedLanguages = async () => {
    try {
      const langs = await translationService.getSupportedLanguages();
      setLanguages(langs);
    } catch (err) {
      console.error('Failed to load languages:', err);
    }
  };

  const handleTranslate = async () => {
    if (!text.trim()) {
      setError('Please enter text to translate');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const request: TranslationRequest = {
        text: text.trim(),
        targetLanguage,
        sourceLanguage: sourceLanguage === 'auto' ? undefined : sourceLanguage
      };

      const result = await translationService.translate(request);
      setTranslatedText(result.translatedText);
      setDetectedLanguage(result.sourceLanguage);
      
      if (onTranslation) {
        onTranslation(result);
      }
    } catch (err: any) {
      setError(err.message || 'Translation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDetectLanguage = async () => {
    if (!text.trim()) {
      setError('Please enter text to detect language');
      return;
    }

    try {
      const detected = await translationService.detectLanguage(text.trim());
      setDetectedLanguage(detected);
      setSourceLanguage(detected);
    } catch (err: any) {
      setError(err.message || 'Language detection failed');
    }
  };

  const handleSwapLanguages = () => {
    if (sourceLanguage !== 'auto') {
      setSourceLanguage(targetLanguage);
      setTargetLanguage(sourceLanguage);
      setText(translatedText);
      setTranslatedText(text);
    }
  };

  return (
    <div className={`translation-component ${className}`}>
      <div className="space-y-4">
        {/* Language Selector */}
        {showLanguageSelector && (
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From
              </label>
              <select
                value={sourceLanguage}
                onChange={(e) => setSourceLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="auto">Auto Detect</option>
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleSwapLanguages}
              className="mt-6 p-2 text-gray-500 hover:text-gray-700"
              title="Swap languages"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </button>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Text Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Text to translate
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text to translate..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
          />
        </div>

        {/* Detected Language */}
        {detectedLanguage && (
          <div className="text-sm text-gray-600">
            Detected language: <span className="font-medium">{detectedLanguage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={handleTranslate}
            disabled={isLoading || !text.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Translating...' : 'Translate'}
          </button>
          
          <button
            onClick={handleDetectLanguage}
            disabled={isLoading || !text.trim()}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Detect Language
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Translation Result */}
        {translatedText && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Translation
            </label>
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
              <p className="text-gray-800">{translatedText}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TranslationComponent;
