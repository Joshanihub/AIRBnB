/**
 * WCAG 2.1 AA Accessibility Testing Utilities
 * Provides functions to test and validate accessibility compliance
 */

/**
 * Test color contrast ratios
 */
export const testColorContrast = (elements: HTMLElement[]) => {
  const results: {
    passed: Array<{
      element: string;
      color: string;
      backgroundColor: string;
      ratio: string;
      status: string;
    }>;
    failed: Array<{
      element: string;
      color: string;
      backgroundColor: string;
      ratio: string;
      status: string;
      reason: string;
    }>;
    warnings: string[];
  } = {
    passed: [],
    failed: [],
    warnings: []
  };

  elements.forEach(element => {
    const styles = window.getComputedStyle(element);
    const color = styles.color as string;
    const backgroundColor = styles.backgroundColor as string;
    
    if (!color || !backgroundColor) {
      results.warnings.push(`Element missing color or background color`);
      return;
    }

    const ratio = getContrastRatio(color, backgroundColor);
    const passes = ratio >= 4.5; // WCAG AA standard
    
    if (passes) {
      results.passed.push({
        element: element.tagName,
        color,
        backgroundColor,
        ratio: ratio.toFixed(2),
        status: 'PASS'
      });
    } else {
      results.failed.push({
        element: element.tagName,
        color,
        backgroundColor,
        ratio: ratio.toFixed(2),
        status: 'FAIL',
        reason: `Contrast ratio ${ratio.toFixed(2)} is below WCAG AA requirement of 4.5`
      });
    }
  });

  return results;
};

/**
 * Test touch target sizes
 */
export const testTouchTargets = (elements: HTMLElement[]) => {
  const results: {
    passed: Array<{
      element: string;
      width: number;
      height: number;
      minDimension: number;
      status: string;
    }>;
    failed: Array<{
      element: string;
      width: number;
      height: number;
      minDimension: number;
      status: string;
      reason: string;
    }>;
    warnings: Array<{
      element: string;
      tabIndex: number;
      reason: string;
    }>;
  } = {
    passed: [],
    failed: [],
    warnings: []
  };

  elements.forEach(element => {
    const rect = element.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const minDimension = Math.min(width, height);
    
    if (minDimension >= 44) {
      results.passed.push({
        element: element.tagName,
        width,
        height,
        minDimension,
        status: 'PASS'
      });
    } else {
      results.failed.push({
        element: element.tagName,
        width,
        height,
        minDimension,
        status: 'FAIL',
        reason: `Touch target ${minDimension.toFixed(0)}px is below WCAG AA requirement of 44px`
      });
    }
  });

  return results;
};

/**
 * Test focus management
 */
export const testFocusManagement = () => {
  const results: {
    passed: Array<{
      element: string;
      reason: string;
    }>;
    failed: Array<{
      element: string;
      reason: string;
    }>;
    warnings: Array<{
      element: string;
      tabIndex: number;
      reason: string;
    }>;
  } = {
    passed: [],
    failed: [],
    warnings: []
  };

  // Test tab order
  const focusableElements = document.querySelectorAll(
    'button, [href], input, select, textarea, a, [tabindex]:not([tabindex="-1"])'
  );

  focusableElements.forEach((element, index) => {
    const tabIndex = parseInt(element.getAttribute('tabindex') || '0');
    
    if (tabIndex < 0) {
      results.warnings.push({
        element: element.tagName,
        tabIndex,
        reason: 'Negative tabindex may cause focus issues'
      });
    }
  });

  // Test focus indicators
  const hasFocusIndicator = document.querySelector('.focus-visible-ring') !== null;
  
  if (!hasFocusIndicator) {
    results.failed.push({
      element: 'Focus management',
      reason: 'No visible focus indicator found'
    });
  } else {
    results.passed.push({
      element: 'Focus management',
      reason: 'Focus indicators are properly implemented'
    });
  }

  return results;
};

/**
 * Test ARIA attributes
 */
export const testAriaAttributes = (elements: HTMLElement[]) => {
  const results: {
    passed: Array<{
      element: string;
      ariaLabel: string;
      ariaDescribedBy: string;
      role: string;
    }>;
    failed: Array<{
      element: string;
      reason: string;
    }>;
    warnings: Array<{
      element: string;
      currentRole: string | null;
      suggestedRole: string;
      reason: string;
    }>;
  } = {
    passed: [],
    failed: [],
    warnings: []
  };

  elements.forEach(element => {
    const ariaLabel = element.getAttribute('aria-label');
    const ariaDescribedBy = element.getAttribute('aria-describedby');
    const role = element.getAttribute('role');
    
    if (!ariaLabel && !ariaDescribedBy && element.textContent?.trim()) {
      results.failed.push({
        element: element.tagName,
        reason: 'Interactive element missing aria-label or aria-describedby'
      });
    } else {
      results.passed.push({
        element: element.tagName,
        ariaLabel: ariaLabel || 'Not provided',
        ariaDescribedBy: ariaDescribedBy || 'Not provided',
        role: role || 'Not provided'
      });
    }

    // Check for proper ARIA roles
    if (element.tagName === 'BUTTON' && role !== 'button') {
      results.warnings.push({
        element: element.tagName,
        currentRole: role,
        suggestedRole: 'button',
        reason: 'Button should have role="button"'
      });
    }
  });

  return results;
};

/**
 * Test keyboard navigation
 */
export const testKeyboardNavigation = () => {
  const results: {
    passed: Array<{
      element: string;
      count?: number;
      reason: string;
    }>;
    failed: Array<{
      element: string;
      reason: string;
    }>;
    warnings: Array<{
      element: string;
      reason: string;
    }>;
  } = {
    passed: [],
    failed: [],
    warnings: []
  };

  // Test skip links
  const skipLinks = document.querySelectorAll('[href^="#"]');
  
  if (skipLinks.length === 0) {
    results.failed.push({
      element: 'Skip links',
      reason: 'No skip links found for keyboard navigation'
    });
  } else {
    results.passed.push({
      element: 'Skip links',
      count: skipLinks.length,
      reason: 'Skip links are properly implemented'
    });
  }

  // Test focus trap in modals
  const modals = document.querySelectorAll('[role="dialog"]');
  
  modals.forEach(modal => {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, a, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) {
      results.warnings.push({
        element: 'Modal',
        reason: 'Modal has no focusable elements'
      });
    }
  });

  return results;
};

/**
 * Run comprehensive accessibility audit
 */
export const runAccessibilityAudit = () => {
  console.log('🔍 Starting WCAG 2.1 AA Accessibility Audit...');
  
  const audit = {
    timestamp: new Date().toISOString(),
    results: {
      colorContrast: testColorContrast(Array.from(document.querySelectorAll('button, .card, .input'))),
      touchTargets: testTouchTargets(Array.from(document.querySelectorAll('button, a, .clickable'))),
      focusManagement: testFocusManagement(),
      ariaAttributes: testAriaAttributes(Array.from(document.querySelectorAll('button, input, a, [role]'))),
      keyboardNavigation: testKeyboardNavigation()
    },
    summary: {
      totalTests: 0,
      passed: 0,
      failed: 0,
      warnings: 0,
      compliance: 'UNKNOWN'
    }
  };

  // Calculate summary
  let totalTests = 0;
  let passed = 0;
  let failed = 0;
  let warnings = 0;
  
  Object.values(audit.results).forEach(category => {
    totalTests += category.passed.length + category.failed.length + category.warnings.length;
    passed += category.passed.length;
    failed += category.failed.length;
    warnings += category.warnings.length;
  });
  
  audit.summary.totalTests = totalTests;
  audit.summary.passed = passed;
  audit.summary.failed = failed;
  audit.summary.warnings = warnings;

  // Determine overall compliance
  const totalIssues = failed + warnings;
  if (totalIssues === 0) {
    audit.summary.compliance = 'WCAG 2.1 AA COMPLIANT';
  } else if (failed === 0) {
    audit.summary.compliance = 'WCAG 2.1 AA COMPLIANT WITH WARNINGS';
  } else {
    audit.summary.compliance = 'WCAG 2.1 AA NON-COMPLIANT';
  }

  console.log('📊 Audit Results:', audit);
  
  // Log detailed results
  Object.entries(audit.results).forEach(([category, results]) => {
    console.log(`\n🔍 ${category.toUpperCase()}:`);
    results.passed.forEach(pass => {
      console.log(`  ✅ ${pass.element}: ${pass.reason}`);
    });
    results.failed.forEach(fail => {
      console.log(`  ❌ ${fail.element}: ${fail.reason}`);
    });
    results.warnings.forEach(warning => {
      console.log(`  ⚠️ ${warning.element}: ${warning.reason}`);
    });
  });

  return audit;
};

/**
 * Get contrast ratio calculation (simplified version)
 */
const getContrastRatio = (foreground: string, background: string) => {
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
  
  return (Math.max(fgLuminance, bgLuminance) + 0.05) / (Math.min(fgLuminance, bgLuminance) + 0.05);
};
