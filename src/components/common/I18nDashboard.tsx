'use client';

import React, { useState, useEffect } from 'react';
import { TranslationComponent } from './TranslationComponent';
import { CurrencyConverter } from './CurrencyConverter';
import { currencyService } from '@/services/currency.service';

interface I18nSettings {
  language: string;
  currency: string;
  autoTranslate: boolean;
  autoConvertCurrency: boolean;
}

interface I18nDashboardProps {
  className?: string;
}

export const I18nDashboard: React.FC<I18nDashboardProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'translate' | 'currency' | 'settings'>('translate');
  const [settings, setSettings] = useState<I18nSettings>({
    language: 'en',
    currency: 'USD',
    autoTranslate: false,
    autoConvertCurrency: true
  });
  const [currencies, setCurrencies] = useState<any[]>([]);

  const loadCurrencies = async () => {
    try {
      const currencyList = await currencyService.getSupportedCurrencies();
      setCurrencies(currencyList);
    } catch (err) {
      console.error('Failed to load currencies:', err);
    }
  };

  const loadUserSettings = () => {
    // Load from localStorage
    const savedSettings = localStorage.getItem('i18n-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      await loadCurrencies();
      loadUserSettings();
    };
    initializeData();
  }, []);

  const saveSettings = (newSettings: I18nSettings) => {
    setSettings(newSettings);
    localStorage.setItem('i18n-settings', JSON.stringify(newSettings));
    currencyService.setUserPreferredCurrency(newSettings.currency);
  };

  const handleTranslation = (translation: any) => {
    console.log('Translation completed:', translation);
  };

  const handleConversion = (conversion: any) => {
    console.log('Currency conversion completed:', conversion);
  };

  return (
    <div className={`i18n-dashboard ${className}`}>
      <div className="bg-white rounded-lg shadow-lg">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('translate')}
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === 'translate'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Translation
            </button>
            <button
              onClick={() => setActiveTab('currency')}
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === 'currency'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Currency
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Settings
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'translate' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Real-time Translation</h2>
              <TranslationComponent
                onTranslation={handleTranslation}
                className="max-w-2xl"
              />
              
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h3 className="font-medium text-blue-900 mb-2">Translation Features</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 100+ languages supported</li>
                  <li>• Automatic language detection</li>
                  <li>• Batch translation support</li>
                  <li>• Smart caching for faster responses</li>
                  <li>• Rate limiting to prevent abuse</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'currency' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Currency Conversion</h2>
              <CurrencyConverter
                onConversion={handleConversion}
                className="max-w-2xl"
              />
              
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
                <h3 className="font-medium text-green-900 mb-2">Currency Features</h3>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• 168+ currencies supported</li>
                  <li>• Real-time exchange rates</li>
                  <li>• Historical rate data</li>
                  <li>• Localized formatting</li>
                  <li>• 15-minute rate updates</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Internationalization Settings</h2>
              
              <div className="space-y-6 max-w-2xl">
                {/* Language Settings */}
                <div>
                  <h3 className="text-lg font-medium mb-3">Language Preferences</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Default Language
                      </label>
                      <select
                        value={settings.language}
                        onChange={(e) => saveSettings({ ...settings, language: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                        <option value="pt">Portuguese</option>
                        <option value="zh">Chinese</option>
                        <option value="ja">Japanese</option>
                        <option value="ko">Korean</option>
                        <option value="ar">Arabic</option>
                      </select>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="autoTranslate"
                        checked={settings.autoTranslate}
                        onChange={(e) => saveSettings({ ...settings, autoTranslate: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="autoTranslate" className="ml-2 text-sm text-gray-700">
                        Automatically translate content to my preferred language
                      </label>
                    </div>
                  </div>
                </div>

                {/* Currency Settings */}
                <div>
                  <h3 className="text-lg font-medium mb-3">Currency Preferences</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Preferred Currency
                      </label>
                      <select
                        value={settings.currency}
                        onChange={(e) => saveSettings({ ...settings, currency: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {currencies.map((currency) => (
                          <option key={currency.code} value={currency.code}>
                            {currency.code} - {currency.name} ({currency.symbol})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="autoConvertCurrency"
                        checked={settings.autoConvertCurrency}
                        onChange={(e) => saveSettings({ ...settings, autoConvertCurrency: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="autoConvertCurrency" className="ml-2 text-sm text-gray-700">
                        Automatically convert prices to my preferred currency
                      </label>
                    </div>
                  </div>
                </div>

                {/* Current Settings Display */}
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
                  <h3 className="font-medium text-gray-900 mb-2">Current Settings</h3>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p><strong>Language:</strong> {settings.language}</p>
                    <p><strong>Currency:</strong> {settings.currency}</p>
                    <p><strong>Auto-translate:</strong> {settings.autoTranslate ? 'Enabled' : 'Disabled'}</p>
                    <p><strong>Auto-convert:</strong> {settings.autoConvertCurrency ? 'Enabled' : 'Disabled'}</p>
                  </div>
                </div>

                {/* Reset Button */}
                <div>
                  <button
                    onClick={() => {
                      const defaultSettings: I18nSettings = {
                        language: 'en',
                        currency: 'USD',
                        autoTranslate: false,
                        autoConvertCurrency: true
                      };
                      saveSettings(defaultSettings);
                    }}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                  >
                    Reset to Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default I18nDashboard;
