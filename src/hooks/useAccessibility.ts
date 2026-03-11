"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

interface AccessibilitySettings {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  screenReader: boolean;
  keyboardNavigation: boolean;
  focusVisible: boolean;
  colorBlindness: 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
  announcements: boolean;
  autoScroll: boolean;
  skipLinks: boolean;
  ariaLabels: boolean;
  altText: boolean;
}

interface AccessibilityAnnouncement {
  id: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'polite' | 'assertive';
  timestamp: Date;
  duration?: number; // auto-clear after this many milliseconds
}

interface AccessibilityMetrics {
  keyboardUsage: number;
  screenReaderUsage: number;
  voiceControlUsage: number;
  errorCount: number;
  helpRequests: number;
  lastActivity: Date;
}

export const useAccessibility = () => {
  // Initialize with lazy evaluation of localStorage and system preferences
  const getInitialSettings = (): AccessibilitySettings => {
    // Try to load saved settings
    const savedSettings = localStorage.getItem('accessibility_settings');
    let parsedSettings: Partial<AccessibilitySettings> = {};
    
    if (savedSettings) {
      try {
        parsedSettings = JSON.parse(savedSettings);
      } catch (error) {
        console.warn('Failed to parse accessibility settings:', error);
      }
    }

    // Detect system preferences
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;

    return {
      reducedMotion: parsedSettings.reducedMotion || prefersReducedMotion,
      highContrast: parsedSettings.highContrast || prefersHighContrast,
      largeText: parsedSettings.largeText || false,
      screenReader: parsedSettings.screenReader || false,
      keyboardNavigation: parsedSettings.keyboardNavigation || false,
      focusVisible: parsedSettings.focusVisible !== undefined ? parsedSettings.focusVisible : true,
      colorBlindness: parsedSettings.colorBlindness || 'none',
      announcements: parsedSettings.announcements !== undefined ? parsedSettings.announcements : true,
      autoScroll: parsedSettings.autoScroll || false,
      skipLinks: parsedSettings.skipLinks !== undefined ? parsedSettings.skipLinks : true,
      ariaLabels: parsedSettings.ariaLabels !== undefined ? parsedSettings.ariaLabels : true,
      altText: parsedSettings.altText !== undefined ? parsedSettings.altText : true
    };
  };

  const [settings, setSettings] = useState<AccessibilitySettings>(getInitialSettings);

  const [announcements, setAnnouncements] = useState<AccessibilityAnnouncement[]>([]);
  const [metrics, setMetrics] = useState<AccessibilityMetrics>({
    keyboardUsage: 0,
    screenReaderUsage: 0,
    voiceControlUsage: 0,
    errorCount: 0,
    helpRequests: 0,
    lastActivity: new Date()
  });

  const announcementRef = useRef<HTMLDivElement>(null);
  const focusTrapRef = useRef<HTMLElement | null>(null);

  // Apply accessibility settings to CSS
  const applyAccessibilitySettings = useCallback((settings: Partial<AccessibilitySettings>) => {
    const root = document.documentElement;
    
    if (settings.reducedMotion !== undefined) {
      root.style.setProperty('--accessibility-reduced-motion', settings.reducedMotion ? '1' : '0');
    }
    
    if (settings.highContrast !== undefined) {
      root.style.setProperty('--accessibility-high-contrast', settings.highContrast ? '1' : '0');
    }
    
    if (settings.largeText !== undefined) {
      root.style.setProperty('--accessibility-large-text', settings.largeText ? '1' : '0');
    }
    
    if (settings.colorBlindness !== undefined) {
      root.style.setProperty('--accessibility-color-blindness', settings.colorBlindness);
    }
  }, []);

  // Make announcement to screen readers
  const announce = useCallback((
    message: string, 
    priority: AccessibilityAnnouncement['priority'] = 'polite',
    duration?: number
  ) => {
    if (!settings.announcements) return;

    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;

    if (announcementRef.current) {
      announcementRef.current.appendChild(announcement);
      
      if (duration) {
        setTimeout(() => {
          announcement.remove();
        }, duration);
      }
    }
  }, [settings.announcements]);

  // Apply CSS settings when they change
  useEffect(() => {
    applyAccessibilitySettings(settings);
  }, [settings, applyAccessibilitySettings]);

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<AccessibilitySettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('accessibility_settings', JSON.stringify(updated));
    applyAccessibilitySettings(updated);
  }, [settings, applyAccessibilitySettings]);

  // Validate color contrast
  const validateColorContrast = useCallback((foreground: string, background: string): {
    ratio: number;
    wcagAA: boolean;
    wcagAAA: boolean;
  } => {
    // Convert hex to RGB
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };

    const fg = hexToRgb(foreground);
    const bg = hexToRgb(background);
    
    if (!fg || !bg) return { ratio: 0, wcagAA: false, wcagAAA: false };

    // Calculate relative luminance
    const getLuminance = (rgb: { r: number; g: number; b: number }) => {
      const rsRGB = rgb.r / 255;
      const gsRGB = rgb.g / 255;
      const bsRGB = rgb.b / 255;
      
      const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
      const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
      const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);
      
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const fgLuminance = getLuminance(fg);
    const bgLuminance = getLuminance(bg);

    // Calculate contrast ratio
    const lighter = Math.max(fgLuminance, bgLuminance);
    const darker = Math.min(fgLuminance, bgLuminance);
    const ratio = (lighter + 0.05) / (darker + 0.05);

    return {
      ratio: Math.round(ratio * 100) / 100,
      wcagAA: ratio >= 4.5,
      wcagAAA: ratio >= 7
    };
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Track keyboard usage
    setMetrics(prev => ({
      ...prev,
      keyboardUsage: prev.keyboardUsage + 1,
      lastActivity: new Date()
    }));

    // Common accessibility shortcuts
    switch (event.key) {
      case 'Tab':
        // Show focus indicator
        document.body.classList.add('keyboard-navigation');
        break;
        
      case 'Escape':
        // Close modals, dropdowns, etc.
        const activeElement = document.activeElement as HTMLElement;
        if (activeElement && activeElement.closest('[role="dialog"], .modal, .dropdown')) {
          activeElement.blur();
          announce('Modal closed');
        }
        break;
        
      case 'Enter':
      case ' ':
        // Handle activation for custom elements
        const target = event.target as HTMLElement;
        if (target && target.getAttribute('role') === 'button' && target.tagName !== 'BUTTON') {
          target.click();
          event.preventDefault();
        }
        break;
    }
  }, [announce]);

  // Handle mouse usage (hide keyboard indicators)
  const handleMouseDown = useCallback(() => {
    document.body.classList.remove('keyboard-navigation');
  }, []);

  // Focus trap for modals
  const trapFocus = useCallback((element: HTMLElement) => {
    focusTrapRef.current = element;
    
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length > 0) {
      (focusableElements[0] as HTMLElement).focus();
    }
  }, []);

  // Release focus trap
  const releaseFocus = useCallback(() => {
    focusTrapRef.current = null;
  }, []);

  // Check if element is in viewport
  const isInViewport = useCallback((element: HTMLElement): boolean => {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= window.innerHeight &&
      rect.right <= window.innerWidth
    );
  }, []);

  // Scroll to element with accessibility considerations
  const scrollToElement = useCallback((element: HTMLElement, options: { 
    behavior?: ScrollBehavior; 
    block?: ScrollLogicalPosition; 
    inline?: ScrollLogicalPosition;
  } = {}) => {
    const defaultOptions = {
      behavior: settings.reducedMotion ? 'auto' : 'smooth',
      block: 'start',
      inline: 'nearest'
    };

    element.scrollIntoView({ 
      behavior: (settings.reducedMotion ? 'auto' : 'smooth') as ScrollBehavior,
      block: 'start' as ScrollLogicalPosition,
      inline: 'nearest' as ScrollLogicalPosition,
      ...options 
    });
    
    // Announce to screen readers
    const elementText = element.textContent || element.getAttribute('aria-label') || '';
    announce(`Scrolled to: ${elementText}`);
  }, [settings.reducedMotion, announce]);

  // Generate alt text for images
  const generateAltText = useCallback((imageElement: HTMLImageElement): string => {
    // Try to get meaningful alt text from various sources
    const alt = imageElement.alt;
    const title = imageElement.title;
    const src = imageElement.src;
    
    if (alt && alt.trim()) return alt;
    if (title && title.trim()) return title;
    
    // Generate descriptive alt text from filename
    const filename = src.split('/').pop() || '';
    const nameWithoutExt = filename.split('.')[0];
    const cleanName = nameWithoutExt.replace(/[-_]/g, ' ');
    
    return `Image: ${cleanName}`;
  }, []);

  // Check if element is keyboard accessible
  const isKeyboardAccessible = useCallback((element: HTMLElement): boolean => {
    const tagName = element.tagName.toLowerCase();
    const tabindex = element.getAttribute('tabindex');
    
    // Elements that are naturally keyboard accessible
    const keyboardAccessibleElements = [
      'a', 'button', 'input', 'select', 'textarea', 
      'area', 'object', 'select', 'textarea'
    ];
    
    if (keyboardAccessibleElements.includes(tagName)) {
      return !element.hasAttribute('disabled');
    }
    
    // Elements with tabindex >= 0
    if (tabindex && parseInt(tabindex) >= 0) {
      return !element.hasAttribute('disabled');
    }
    
    return false;
  }, []);

  // Add keyboard navigation indicators
  const addKeyboardIndicators = useCallback(() => {
    // Add skip links
    if (settings.skipLinks && !document.getElementById('skip-links')) {
      const skipLinks = document.createElement('div');
      skipLinks.id = 'skip-links';
      skipLinks.innerHTML = `
        <a href="#main-content" class="skip-link">Skip to main content</a>
        <a href="#navigation" class="skip-link">Skip to navigation</a>
      `;
      document.body.insertBefore(skipLinks, document.body.firstChild);
    }

    // Add focus indicators
    if (settings.focusVisible) {
      const style = document.createElement('style');
      style.textContent = `
        .keyboard-navigation *:focus {
          outline: 3px solid var(--bnb-accent) !important;
          outline-offset: 2px !important;
        }
        
        .skip-link {
          position: absolute;
          top: -40px;
          left: 6px;
          background: var(--bnb-accent);
          color: white;
          padding: 8px;
          text-decoration: none;
          border-radius: 4px;
          z-index: 9999;
          transition: top 0.3s;
        }
        
        .skip-link:focus {
          top: 6px;
        }
      `;
      document.head.appendChild(style);
    }
  }, [settings.skipLinks, settings.focusVisible]);

  // Add ARIA live region
  const addAriaLiveRegion = useCallback(() => {
    if (!document.getElementById('accessibility-live-region')) {
      const liveRegion = document.createElement('div');
      liveRegion.id = 'accessibility-live-region';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      document.body.appendChild(liveRegion);
    }
  }, []);

  // Initialize accessibility features
  useEffect(() => {
    addKeyboardIndicators();
    addAriaLiveRegion();
    
    // Add event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [handleKeyDown, handleMouseDown, addKeyboardIndicators, addAriaLiveRegion]);

  // Monitor screen reader usage
  useEffect(() => {
    let screenReaderTimer: ReturnType<typeof setInterval>;
    
    const handleScreenReaderChange = () => {
      setMetrics(prev => ({
        ...prev,
        screenReaderUsage: prev.screenReaderUsage + 1,
        lastActivity: new Date()
      }));
    };

    // Detect screen reader through various methods
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = handleScreenReaderChange;
    }
    
    // Check for common screen reader indicators
    const checkScreenReader = () => {
      const hasScreenReader = 
        window.navigator.userAgent.includes('JAWS') ||
        window.navigator.userAgent.includes('NVDA') ||
        window.navigator.userAgent.includes('VoiceOver') ||
        window.navigator.userAgent.includes('TalkBack') ||
        (window as any).srSpeak ||
        document.body.classList.contains('sr-only');
      
      if (hasScreenReader) {
        handleScreenReaderChange();
      }
    };

    screenReaderTimer = setInterval(checkScreenReader, 5000);
    
    return () => {
      clearInterval(screenReaderTimer);
    };
  }, []);

  return {
    // State
    settings,
    announcements,
    metrics,
    
    // Actions
    updateSettings,
    announce,
    trapFocus,
    releaseFocus,
    scrollToElement,
    validateColorContrast,
    generateAltText,
    isKeyboardAccessible,
    isInViewport,
    
    // Utilities
    applyAccessibilitySettings,
    addKeyboardIndicators,
    addAriaLiveRegion
  };
};

export default useAccessibility;
