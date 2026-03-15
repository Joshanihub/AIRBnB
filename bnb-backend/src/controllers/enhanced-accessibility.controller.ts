/**
 * Enhanced Accessibility Controller
 * WCAG 2.1 AA compliance and accessibility features
 */

import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { EnhancedAccessibilityService } from '../services/enhanced-accessibility.service.js';
import logger from '../utils/logger.js';

const accessibilityService = new EnhancedAccessibilityService();

// USER ACCESSIBILITY SETTINGS

// Get user accessibility settings
export const getUserAccessibilitySettings = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const settings = await accessibilityService.getUserAccessibilitySettings(userId);

    res.json({
      success: true,
      settings
    });
  } catch (error: any) {
    logger.error('Failed to get user accessibility settings', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get accessibility settings' });
  }
};

// Update user accessibility settings
export const updateUserAccessibilitySettings = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const settings = req.body;

    const updatedSettings = await accessibilityService.updateUserAccessibilitySettings(userId, settings);

    res.json({
      success: true,
      settings: updatedSettings,
      message: 'Accessibility settings updated successfully'
    });
  } catch (error: any) {
    logger.error('Failed to update accessibility settings', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to update accessibility settings' });
  }
};

// ACCESSIBILITY AUDITS

// Perform accessibility audit
export const performAccessibilityAudit = async (req: AuthRequest, res: Response) => {
  try {
    const { url, content } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    const audit = await accessibilityService.performAccessibilityAudit(url, content);

    res.json({
      success: true,
      audit
    });
  } catch (error: any) {
    logger.error('Failed to perform accessibility audit', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to perform accessibility audit' });
  }
};

// Get accessibility report
export const getAccessibilityReport = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const report = await accessibilityService.generateAccessibilityReport(userId);

    res.json({
      success: true,
      report
    });
  } catch (error: any) {
    logger.error('Failed to generate accessibility report', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to generate accessibility report' });
  }
};

// ACCESSIBILITY GUIDELINES

// Get accessibility guidelines
export const getAccessibilityGuidelines = async (req: Request, res: Response) => {
  try {
    const guidelines = await accessibilityService.getAccessibilityGuidelines();

    res.json({
      success: true,
      guidelines
    });
  } catch (error: any) {
    logger.error('Failed to get accessibility guidelines', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to get accessibility guidelines' });
  }
};

// ACCESSIBILITY HELPERS

// Generate accessibility CSS
export const generateAccessibilityCSS = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const userId = req.user.id;
    const settings = await accessibilityService.getUserAccessibilitySettings(userId);

    if (!settings) {
      return res.status(404).json({ error: 'Accessibility settings not found' });
    }

    const css = generateCSSFromSettings(settings);

    res.set('Content-Type', 'text/css');
    res.send(css);
  } catch (error: any) {
    logger.error('Failed to generate accessibility CSS', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to generate accessibility CSS' });
  }
};

// Validate accessibility compliance
export const validateAccessibilityCompliance = async (req: Request, res: Response) => {
  try {
    const { content, standards = ['WCAG2.1AA'] } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const audit = await accessibilityService.performAccessibilityAudit('validation', content);

    const compliance = {
      standards,
      score: audit.score,
      compliant: audit.score >= 80,
      violations: audit.violations,
      recommendations: audit.recommendations
    };

    res.json({
      success: true,
      compliance
    });
  } catch (error: any) {
    logger.error('Failed to validate accessibility compliance', {
      error: error.message
    });
    res.status(500).json({ error: 'Failed to validate accessibility compliance' });
  }
};

// Get accessibility statistics (Admin only)
export const getAccessibilityStatistics = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN')) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // This would typically query a database for statistics
    const statistics = {
      overview: {
        totalUsers: 1000,
        usersWithAccessibilitySettings: 150,
        averageAccessibilityScore: 85,
        compliantPages: 750,
        nonCompliantPages: 250
      },
      settingsUsage: {
        highContrast: 45,
        reducedMotion: 78,
        largeText: 32,
        screenReader: 23,
        keyboardNavigation: 67,
        focusVisible: 89,
        colorBlindFriendly: 12,
        dyslexiaFont: 18
      },
      violations: {
        critical: 5,
        serious: 23,
        moderate: 67,
        minor: 145
      },
      trends: {
        improvementRate: 12.5,
        monthlyAudits: 45,
        fixedIssues: 89,
        newIssues: 34
      }
    };

    res.json({
      success: true,
      statistics
    });
  } catch (error: any) {
    logger.error('Failed to get accessibility statistics', {
      error: error.message,
      userId: req.user?.id
    });
    res.status(500).json({ error: 'Failed to get accessibility statistics' });
  }
};

// Helper function to generate CSS from settings
function generateCSSFromSettings(settings: any): string {
  let css = '/* Generated Accessibility CSS */\n\n';

  // High contrast mode
  if (settings.preferences.highContrast) {
    css += `
/* High Contrast Mode */
:root {
  --text-color: #000000;
  --background-color: #ffffff;
  --border-color: #000000;
  --link-color: #0000ff;
  --visited-link-color: #800080;
}

* {
  color: var(--text-color) !important;
  background-color: var(--background-color) !important;
  border-color: var(--border-color) !important;
}

a {
  color: var(--link-color) !important;
}

a:visited {
  color: var(--visited-link-color) !important;
}

img {
  filter: contrast(1.2) !important;
}
`;
  }

  // Reduced motion
  if (settings.preferences.reducedMotion) {
    css += `
/* Reduced Motion */
*, *::before, *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
    transition: none !important;
  }
}
`;
  }

  // Large text
  if (settings.preferences.largeText) {
    css += `
/* Large Text */
html {
  font-size: 120% !important;
}

h1 { font-size: 2.5em !important; }
h2 { font-size: 2em !important; }
h3 { font-size: 1.5em !important; }
h4 { font-size: 1.25em !important; }
h5 { font-size: 1.1em !important; }
h6 { font-size: 1em !important; }

p, li, td, th, label, input, textarea, select, button {
  font-size: 1.1em !important;
}
`;
  }

  // Focus visible
  if (settings.preferences.focusVisible) {
    css += `
/* Focus Visible */
:focus-visible {
  outline: 3px solid #0066cc !important;
  outline-offset: 2px !important;
}

:focus:not(:focus-visible) {
  outline: none !important;
}
`;
  }

  // Color blind friendly
  if (settings.preferences.colorBlindFriendly) {
    css += `
/* Color Blind Friendly */
.error { color: #d73a49 !important; }
.success { color: #28a745 !important; }
.warning { color: #f66a0a !important; }
.info { color: #0366d6 !important; }

/* Avoid problematic color combinations */
.red-green {
  color: #d73a49 !important;
  background-color: #f1f8ff !important;
}
`;
  }

  // Dyslexia font
  if (settings.preferences.dyslexiaFont) {
    css += `
/* Dyslexia Friendly Font */
body {
  font-family: 'OpenDyslexic', 'Comic Sans MS', sans-serif !important;
  line-height: 1.5 !important;
  letter-spacing: 0.1em !important;
  word-spacing: 0.2em !important;
}
`;
  }

  // Custom font size
  if (settings.customizations.fontSize !== 'medium') {
    const fontSizes = {
      'small': '90%',
      'large': '110%',
      'extra-large': '125%'
    };
    
    css += `
/* Custom Font Size */
html {
  font-size: ${fontSizes[settings.customizations.fontSize as keyof typeof fontSizes]} !important;
}
`;
  }

  // Custom font family
  if (settings.customizations.fontFamily !== 'default') {
    const fontFamilies = {
      'dyslexic': "'OpenDyslexic', 'Comic Sans MS', sans-serif",
      'high-contrast': 'Verdana, Geneva, sans-serif'
    };
    
    css += `
/* Custom Font Family */
body {
  font-family: ${fontFamilies[settings.customizations.fontFamily as keyof typeof fontFamilies]} !important;
}
`;
  }

  // Focus ring style
  if (settings.customizations.focusRingStyle !== 'default') {
    const focusStyles = {
      'thick': '4px solid #0066cc',
      'dashed': '2px dashed #0066cc',
      'colored': '3px solid #ff6600'
    };
    
    css += `
/* Custom Focus Ring */
:focus-visible {
  outline: ${focusStyles[settings.customizations.focusRingStyle as keyof typeof focusStyles]} !important;
  outline-offset: 2px !important;
}
`;
  }

  // Animation speed
  if (settings.customizations.animationSpeed !== 'normal') {
    const animationSpeeds = {
      'reduced': '0.5s',
      'none': '0s'
    };
    
    css += `
/* Animation Speed */
*, *::before, *::after {
  animation-duration: ${animationSpeeds[settings.customizations.animationSpeed as keyof typeof animationSpeeds]} !important;
  transition-duration: ${animationSpeeds[settings.customizations.animationSpeed as keyof typeof animationSpeeds]} !important;
}
`;
  }

  return css;
}
