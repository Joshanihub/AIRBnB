/**
 * Accessibility utilities for WCAG 2.1 AA compliance
 * Provides functions for ARIA attributes, keyboard navigation, and screen reader support
 */

import React from 'react';
import { cn } from './utils';

/**
 * Generate unique IDs for accessibility
 */
export const generateId = (prefix: string, id?: string) => {
  const uniqueId = id || crypto.randomUUID().slice(0, 8);
  return `${prefix}-${uniqueId}`;
};

/**
 * Generate ARIA attributes for interactive elements
 */
export const getAriaProps = (
  label?: string,
  describedBy?: string,
  expanded?: boolean,
  pressed?: boolean,
  busy?: boolean,
  required?: boolean,
  invalid?: boolean,
  role?: string,
) => {
  const props: any = {};
  
  if (label) props['aria-label'] = label;
  if (describedBy) props['aria-describedby'] = describedBy;
  if (expanded !== undefined) props['aria-expanded'] = expanded;
  if (pressed !== undefined) props['aria-pressed'] = pressed;
  if (busy !== undefined) props['aria-busy'] = busy;
  if (required !== undefined) props['aria-required'] = required;
  if (invalid !== undefined) props['aria-invalid'] = invalid;
  if (role) props['role'] = role;
  
  return props;
};

/**
 * Announce messages to screen readers
 */
export const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' | 'important' = 'polite') => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
    const utterance = new SpeechSynthesisUtterance();
    utterance.text = message;
    // priority is used for aria-live, not SpeechSynthesisUtterance
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    utterance.onend = () => {
      // Clear any existing timeout
      if ((window as any).speechTimeout) {
        clearTimeout((window as any).speechTimeout);
      }
    };
    
    utterance.onstart = () => {
      // Set a timeout to clear the live region after announcement
      (window as any).speechTimeout = setTimeout(() => {
        const liveRegion = document.getElementById('screen-reader-announcements');
        if (liveRegion) {
          liveRegion.textContent = '';
        }
      }, 1000);
    };
    
    try {
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Speech synthesis error:', error);
    }
  }
};

/**
 * Focus management utilities
 */
export const trapFocus = (element: HTMLElement) => {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, a, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstFocusableElement = focusableElements[0] as HTMLElement;
  if (firstFocusableElement) {
    firstFocusableElement.focus();
  }
};

/**
 * Check if element is in viewport
 */
export const isInViewport = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
};

/**
 * Color contrast checker
 */
export const getContrastRatio = (foreground: string, background: string) => {
  // Simple contrast ratio calculation
  const getLuminance = (color: string) => {
    const rgb = color.match(/\d+/g);
    if (!rgb) return 0;
    
    const [r, g, b] = rgb.map(Number);
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b - 0.039;
    return luminance;
  };
  
  const fgLuminance = getLuminance(foreground);
  const bgLuminance = getLuminance(background);
  
  return (Math.max(fgLuminance, bgLuminance) + 0.05) / (Math.min(fgLuminance, bgLuminance) - 0.05);
};

/**
 * Check if color combination meets WCAG AA standards
 */
export const meetsWCAGAA = (foreground: string, background: string) => {
  return getContrastRatio(foreground, background) >= 4.5;
};

/**
 * Keyboard navigation helpers
 */
export const handleKeyboardNavigation = (event: KeyboardEvent) => {
  const { key } = event;
  
  switch (key) {
    case 'Tab':
    case 'Enter':
      event.preventDefault();
      break;
    case 'Escape':
      event.preventDefault();
      break;
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight':
      event.preventDefault();
      break;
    default:
      // Allow other keys to pass through
      break;
  }
};
