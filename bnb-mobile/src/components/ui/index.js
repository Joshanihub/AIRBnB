/**
 * Mira Mobile UI Components
 * Central export for all modern UI components
 */

// Import components for use in grouped exports
import Button from './Button';
import Input from './Input';
import Card from './Card';

// Core components
export { default as Button } from './Button';
export { default as Input } from './Input';
export { default as Card } from './Card';

// Component groups for easy importing
export const Core = {
  Button,
  Input,
  Card,
};

// Default export with all components
export default {
  Button,
  Input,
  Card,
};
