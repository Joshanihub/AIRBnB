const nextVitals = require('eslint-config-next/core-web-vitals');

module.exports = [
  ...nextVitals,
  {
    rules: {
      'react/no-unescaped-entities': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/static-components': 'warn',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/^#([0-9a-fA-F]{3}){1,2}$/]',
          message: 'Raw hex colors are prohibited. Use MIRA design tokens instead.'
        },
        {
          selector: 'TemplateElement[value.cooked=/^#([0-9a-fA-F]{3}){1,2}$/]',
          message: 'Raw hex colors are prohibited. Use MIRA design tokens instead.'
        }
      ]
    }
  }
];
