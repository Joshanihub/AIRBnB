/**
 * Enhanced Localization Service
 * Comprehensive internationalization (i18n) and localization (l10n) system
 */

import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export interface Locale {
  code: string;
  name: string;
  nativeName: string;
  region: string;
  rtl: boolean;
  dateFormat: string;
  timeFormat: string;
  currency: string;
  numberFormat: {
    decimal: string;
    thousands: string;
  };
  weekStartsOn: number; // 0 = Sunday, 1 = Monday
}

export interface Translation {
  key: string;
  value: string;
  locale: string;
  context?: string;
  pluralization?: string;
  metadata?: Record<string, any>;
}

export interface LocalizationSettings {
  userId: number;
  preferredLocale: string;
  fallbackLocale: string;
  autoDetect: boolean;
  translateContent: boolean;
  showOriginal: boolean;
  currency: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
}

export class EnhancedLocalizationService {
  /**
   * Get supported locales
   */
  async getSupportedLocales(): Promise<Locale[]> {
    try {
      // Return hardcoded supported locales for now
      return [
        {
          code: 'en',
          name: 'English',
          nativeName: 'English',
          region: 'Global',
          rtl: false,
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12h',
          currency: 'USD',
          numberFormat: {
            decimal: '.',
            thousands: ','
          },
          weekStartsOn: 0
        },
        {
          code: 'fr',
          name: 'French',
          nativeName: 'Français',
          region: 'France',
          rtl: false,
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          currency: 'EUR',
          numberFormat: {
            decimal: ',',
            thousands: ' '
          },
          weekStartsOn: 1
        },
        {
          code: 'es',
          name: 'Spanish',
          nativeName: 'Español',
          region: 'Spain',
          rtl: false,
          dateFormat: 'DD/MM/YYYY',
          timeFormat: '24h',
          currency: 'EUR',
          numberFormat: {
            decimal: ',',
            thousands: '.'
          },
          weekStartsOn: 1
        }
      ];
    } catch (error: any) {
      logger.error('Failed to get supported locales', {
        error: error.message
      });
      return [];
    }
  }

  /**
   * Get user localization settings
   */
  async getUserLocalizationSettings(userId: number): Promise<LocalizationSettings | null> {
    try {
      const settings = await prisma.userLocalization.findUnique({
        where: { user_id: userId }
      });

      return settings ? {
        userId: settings.user_id,
        preferredLocale: settings.preferred_locale,
        fallbackLocale: settings.fallback_locale,
        autoDetect: settings.auto_detect,
        translateContent: settings.translate_content,
        showOriginal: settings.show_original,
        currency: settings.currency,
        timezone: settings.timezone,
        dateFormat: settings.date_format,
        timeFormat: settings.time_format,
        numberFormat: settings.number_format
      } : null;
    } catch (error: any) {
      logger.error('Failed to get user localization settings', {
        error: error.message,
        userId
      });
      return null;
    }
  }

  /**
   * Update user localization settings
   */
  async updateUserLocalizationSettings(
    userId: number,
    settings: Partial<LocalizationSettings>
  ): Promise<LocalizationSettings> {
    try {
      const updatedSettings = await prisma.userLocalization.upsert({
        where: { user_id: userId },
        update: {
          preferred_locale: settings.preferredLocale,
          fallback_locale: settings.fallbackLocale,
          auto_detect: settings.autoDetect,
          translate_content: settings.translateContent,
          show_original: settings.showOriginal,
          currency: settings.currency,
          timezone: settings.timezone,
          date_format: settings.dateFormat,
          time_format: settings.timeFormat,
          number_format: settings.numberFormat,
          updated_at: new Date()
        },
        create: {
          user_id: userId,
          preferred_locale: settings.preferredLocale || 'en',
          fallback_locale: settings.fallbackLocale || 'en',
          auto_detect: settings.autoDetect ?? true,
          translate_content: settings.translateContent ?? false,
          show_original: settings.showOriginal ?? false,
          currency: settings.currency || 'USD',
          timezone: settings.timezone || 'UTC',
          date_format: settings.dateFormat || 'MM/DD/YYYY',
          time_format: settings.timeFormat || '12h',
          number_format: settings.numberFormat || 'en-US'
        }
      });

      logger.info('Localization settings updated', {
        userId,
        settings: Object.keys(settings)
      });

      return {
        userId: updatedSettings.user_id,
        preferredLocale: updatedSettings.preferred_locale,
        fallbackLocale: updatedSettings.fallback_locale,
        autoDetect: updatedSettings.auto_detect,
        translateContent: updatedSettings.translate_content,
        showOriginal: updatedSettings.show_original,
        currency: updatedSettings.currency,
        timezone: updatedSettings.timezone,
        dateFormat: updatedSettings.date_format,
        timeFormat: updatedSettings.time_format,
        numberFormat: updatedSettings.number_format
      };
    } catch (error: any) {
      logger.error('Failed to update user localization settings', {
        error: error.message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get translation
   */
  async getTranslation(
    key: string,
    locale: string,
    context?: string
  ): Promise<string> {
    try {
      const translation = await prisma.translation.findFirst({
        where: {
          key,
          locale,
          context: context || null
        }
      });

      if (translation) {
        return translation.value;
      }

      // Fallback to English if translation not found
      if (locale !== 'en') {
        const englishTranslation = await prisma.translation.findFirst({
          where: {
            key,
            locale: 'en',
            context: context || null
          }
        });

        if (englishTranslation) {
          return englishTranslation.value;
        }
      }

      // Return key as last resort
      return key;
    } catch (error: any) {
      logger.error('Failed to get translation', {
        error: error.message,
        key,
        locale
      });
      return key;
    }
  }

  /**
   * Get multiple translations
   */
  async getTranslations(
    keys: string[],
    locale: string,
    context?: string
  ): Promise<Record<string, string>> {
    try {
      const allTranslations = await prisma.translation.findMany({
        where: {
          key: { in: keys },
          locale,
          context: context || null
        }
      });

      const result: Record<string, string> = {};
      allTranslations.forEach((translation: any) => {
        result[translation.key] = translation.value;
      });

      // Add missing keys
      keys.forEach(key => {
        if (!result[key]) {
          result[key] = key;
        }
      });

      return result;
    } catch (error: any) {
      logger.error('Failed to get translations', {
        error: error.message
      });
      return keys.reduce((acc, key) => ({ ...acc, [key]: key }), {});
    }
  }

  /**
   * Add or update translation
   */
  async addTranslation(
    key: string,
    value: string,
    locale: string,
    context?: string,
    metadata?: Record<string, any>
  ): Promise<Translation> {
    try {
      const existingTranslation = await prisma.translation.findFirst({
        where: {
          key,
          locale,
          context: context || null
        }
      });

      const updatedTranslation = existingTranslation
        ? await prisma.translation.update({
            where: { id: existingTranslation.id },
            data: {
              value,
              metadata: metadata || {},
              updated_at: new Date()
            }
          })
        : await prisma.translation.create({
            data: {
              key,
              value,
              locale,
              context: context || null,
              metadata: metadata || {}
            }
          });

      logger.info('Translation added/updated', {
        key,
        locale,
        context
      });

      return {
        key: updatedTranslation.key,
        value: updatedTranslation.value,
        locale: updatedTranslation.locale,
        context: updatedTranslation.context || undefined,
        metadata: updatedTranslation.metadata as Record<string, any> || undefined
      };
    } catch (error: any) {
      logger.error('Failed to add translation', {
        error: error.message,
        key,
        locale
      });
      throw error;
    }
  }

  /**
   * Format localized content
   */
  async formatLocalizedContent(
    content: string,
    locale: string,
    tokens?: Record<string, any>
  ): Promise<string> {
    try {
      // Extract translation keys from content
      const keyMatches = content.match(/\{\{([^}]+)\}\}/g);
      
      if (!keyMatches) {
        return content;
      }

      let formattedContent = content;

      for (const match of keyMatches) {
        const key = match.replace(/\{\{|\}\}/g, '');
        const translation = await this.getTranslation(key, locale);
        
        // Replace tokens
        let translatedValue = translation;
        if (tokens) {
          for (const [token, replacement] of Object.entries(tokens)) {
            translatedValue = translatedValue.replace(
              new RegExp(`\\{\\{\\s*${token}\\s*\\}\\}`, 'g'),
              String(replacement)
            );
          }
        }
        
        formattedContent = formattedContent.replace(match, translatedValue);
      }
      
      return formattedContent;
    } catch (error: any) {
      logger.error('Failed to format localized content', {
        error: error.message,
        locale
      });
      return content;
    }
  }

  /**
   * Detect locale from request
   */
  async detectLocaleFromRequest(
    acceptLanguageHeader?: string,
    userSettings?: LocalizationSettings
  ): Promise<string> {
    try {
      // Use user preference if available
      if (userSettings?.preferredLocale) {
        return userSettings.preferredLocale;
      }

      // Parse Accept-Language header
      if (acceptLanguageHeader) {
        const locales = this.parseAcceptLanguageHeader(acceptLanguageHeader);
        const supportedLocales = await this.getSupportedLocales();
        const supportedCodes = supportedLocales.map(l => l.code);
        
        for (const locale of locales) {
          if (supportedCodes.includes(locale)) {
            return locale;
          }
        }
      }

      // Default to English
      return 'en';
    } catch (error: any) {
      logger.error('Failed to detect locale', {
        error: error.message
      });
      return 'en';
    }
  }

  /**
   * Get locale by code
   */
  async getLocaleByCode(code: string): Promise<Locale | null> {
    try {
      const locales = await this.getSupportedLocales();
      return locales.find(locale => locale.code === code) || null;
    } catch (error: any) {
      logger.error('Failed to get locale by code', {
        error: error.message,
        code
      });
      return null;
    }
  }

  /**
   * Detect user's preferred locale
   */
  async detectUserLocale(userId: number, acceptLanguageHeader?: string): Promise<string> {
    try {
      // Get user settings first
      const userSettings = await this.getUserLocalizationSettings(userId);
      
      // Use detectLocaleFromRequest to determine the best locale
      return await this.detectLocaleFromRequest(acceptLanguageHeader, userSettings || undefined);
    } catch (error: any) {
      logger.error('Failed to detect user locale', {
        error: error.message,
        userId
      });
      return 'en';
    }
  }

  /**
   * Format date
   */
  async formatDate(date: Date, locale: string, format?: string): Promise<string> {
    try {
      const localeObj = await this.getLocaleByCode(locale);
      if (!localeObj) {
        return date.toLocaleDateString();
      }

      // Use locale-specific formatting
      if (format) {
        return date.toLocaleDateString(locale, { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit' 
        });
      }

      return date.toLocaleDateString(locale, {
        year: localeObj.dateFormat.includes('YYYY') ? 'numeric' : '2-digit',
        month: '2-digit',
        day: '2-digit'
      });
    } catch (error: any) {
      logger.error('Failed to format date', {
        error: error.message,
        locale
      });
      return date.toLocaleDateString();
    }
  }

  /**
   * Format time
   */
  async formatTime(date: Date, locale: string, format?: string): Promise<string> {
    try {
      const localeObj = await this.getLocaleByCode(locale);
      if (!localeObj) {
        return date.toLocaleTimeString();
      }

      const hour12 = localeObj.timeFormat === '12h';
      
      return date.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12
      });
    } catch (error: any) {
      logger.error('Failed to format time', {
        error: error.message,
        locale
      });
      return date.toLocaleTimeString();
    }
  }

  /**
   * Format number
   */
  async formatNumber(number: number, locale: string): Promise<string> {
    try {
      const localeObj = await this.getLocaleByCode(locale);
      if (!localeObj) {
        return number.toString();
      }

      return number.toLocaleString(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      });
    } catch (error: any) {
      logger.error('Failed to format number', {
        error: error.message,
        locale
      });
      return number.toString();
    }
  }

  /**
   * Format currency
   */
  async formatCurrency(amount: number, locale: string, currency?: string): Promise<string> {
    try {
      const localeObj = await this.getLocaleByCode(locale);
      if (!localeObj) {
        return amount.toLocaleString('en-US', {
          style: 'currency',
          currency: currency || 'USD'
        });
      }

      return amount.toLocaleString(locale, {
        style: 'currency',
        currency: currency || localeObj.currency
      });
    } catch (error: any) {
      logger.error('Failed to format currency', {
        error: error.message,
        locale
      });
      return amount.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD'
      });
    }
  }

  /**
   * Get localization statistics
   */
  async getLocalizationStatistics(): Promise<any> {
    try {
      // This would typically query the database for statistics
      // For now, return placeholder statistics
      return {
        totalTranslations: 0,
        supportedLocales: (await this.getSupportedLocales()).length,
        usersWithSettings: 0,
        lastUpdated: new Date().toISOString()
      };
    } catch (error: any) {
      logger.error('Failed to get localization statistics', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Parse Accept-Language header
   */
  private parseAcceptLanguageHeader(header: string): string[] {
    return header
      .split(',')
      .map(lang => lang.split(';')[0].trim())
      .filter(lang => lang.length > 0);
  }
}

export const enhancedLocalizationService = new EnhancedLocalizationService();
