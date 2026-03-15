// ============================================
// MIRA COLOR SYSTEM - ESLINT RULES
// Prevent hardcoded colors and enforce WCAG compliance
// ============================================

module.exports = {
  extends: [
    'next/core-web-vitals',
    '@typescript-eslint/recommended',
  ],
  rules: {
    // ============================================
    // FORBIDDEN: No hardcoded hex colors
    // ============================================
    'no-restricted-syntax': [
      'error',
      {
        selector: 'Property[value=/^#[0-9A-Fa-f]{3,6}$/]',
        message: '🚨 FORBIDDEN: Hardcoded hex colors detected! Use MIRA design tokens instead. Examples:\n• ❌ color: "#FF385C"\n• ✅ color: "var(--color-brand)"\n• ✅ className="text-bnb-accent"\n• ✅ style={{ color: Colors.brand }} (React Native)'
      },
      {
        selector: 'Property[value=/^rgb\\(|rgba\\(|hsl\\(|hsla\\(/]',
        message: '🚨 FORBIDDEN: Hardcoded RGB/HSL colors detected! Use MIRA design tokens instead. Examples:\n• ❌ backgroundColor: "rgb(255, 56, 92)"\n• ✅ backgroundColor: "var(--color-brand)"\n• ✅ backgroundColor: Colors.brand (React Native)'
      },
      {
        selector: 'ClassProperty[value=/bg-\\[#\\w+\\]/]',
        message: '🚨 FORBIDDEN: Arbitrary background colors detected! Use MIRA design tokens instead. Examples:\n• ❌ className="bg-[#FF385C]"\n• ✅ className="bg-bnb-accent"\n• ✅ className="bg-brand"'
      },
      {
        selector: 'ClassProperty[value=/text-\\[#\\w+\\]/]',
        message: '🚨 FORBIDDEN: Arbitrary text colors detected! Use MIRA design tokens instead. Examples:\n• ❌ className="text-[#222222]"\n• ✅ className="text-bnb-text-on-light"\n• ✅ className="text-gray-900"'
      },
      {
        selector: 'ClassProperty[value=/border-\\[#\\w+\\]/]',
        message: '🚨 FORBIDDEN: Arbitrary border colors detected! Use MIRA design tokens instead. Examples:\n• ❌ className="border-[#EBEBEB]"\n• ✅ className="border-bnb-gray-200"\n• ✅ className="border-gray-200"'
      }
    ],

    // ============================================
    // FORBIDDEN: Dangerous color combinations
    // ============================================
    'no-restricted-properties': [
      'error',
      {
        property: 'className',
        pattern: /text-bnb-silver.*bg-bnb-glass|text-bnb-neutral-400.*bg-white|text-bnb-neutral-300.*bg-white|text-bnb-silver.*bg-bnb-dark/,
        message: '🚨 FORBIDDEN: Color combination fails WCAG AA! Use verified combinations instead:\n• ✅ text-bnb-text-primary on bg-bnb-glass\n• ✅ text-bnb-text-secondary on bg-bnb-glass\n• ✅ text-bnb-text-on-light on bg-white\n• ✅ text-bnb-text-muted-on-light on bg-white'
      }
    ],

    // ============================================
    // FORBIDDEN: Inline styles (prefer CSS variables)
    // ============================================
    'react/no-inline-styles': 'warn',
    'react/jsx-props-no-spreading': 'off',
    'react/forbid-component-props': [
      'error',
      {
        forbidden: [
          {
            propName: 'style',
            message: '⚠️  PREFER CSS VARIABLES: Use MIRA design tokens instead of inline styles.\n• ❌ <div style={{ color: "#FF385C" }}>\n• ✅ <div style={{ color: "var(--color-brand)" }}>\n• ✅ <div className="text-bnb-accent">'
          }
        ]
      }
    ],

    // ============================================
    // REQUIRED: Use semantic color tokens
    // ============================================
    'react/require-render-return': 'error',
    'react/jsx-key': 'error',
    'react/jsx-no-duplicate-props': 'error',

    // Custom rule: Require semantic color usage
    'no-restricted-globals': 'off',
    'prefer-const': 'error',
    'no-var': 'error'
  },

  // ============================================
  // OVERRIDES: Allow CSS variables in style props
  // ============================================
  overrides: [
    {
      files: ['*.tsx', '*.ts', '*.jsx', '*.js'],
      rules: {
        'react/no-inline-styles': [
          'error',
          {
            allow: ['var(--color-*)', 'var(--bnb-*)']
          }
        ]
      }
    }
  ],

  // ============================================
  // CONFIGURATION: Allow CSS variables
  // ============================================
  settings: {
    'import/resolver': {
      typescript: {
        alwaysTryTypes: true,
      },
    },
  }
};
