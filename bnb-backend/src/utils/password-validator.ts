/**
 * Password Utilities
 * Validation, strength checking, and security rules
 */

export interface PasswordStrengthResult {
  isValid: boolean;
  strength: 'weak' | 'fair' | 'good' | 'strong';
  score: number;
  feedback: string[];
}

const PASSWORD_RULES = {
  minLength: 8,
  maxLength: 128,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
};

/**
 * Validates password strength
 * Returns detailed feedback and score
 */
export function validatePasswordStrength(password: string): PasswordStrengthResult {
  const feedback: string[] = [];
  let score = 0;

  // Length checks
  if (password.length < PASSWORD_RULES.minLength) {
    feedback.push(`Minimum ${PASSWORD_RULES.minLength} characters required`);
  } else {
    score += 20;
  }

  if (password.length > PASSWORD_RULES.maxLength) {
    feedback.push(`Maximum ${PASSWORD_RULES.maxLength} characters allowed`);
    return { isValid: false, strength: 'weak', score: 0, feedback };
  }

  // Character type checks
  if (!PASSWORD_RULES.hasUppercase.test(password)) {
    feedback.push('Add at least one uppercase letter (A-Z)');
  } else {
    score += 20;
  }

  if (!PASSWORD_RULES.hasLowercase.test(password)) {
    feedback.push('Add at least one lowercase letter (a-z)');
  } else {
    score += 20;
  }

  if (!PASSWORD_RULES.hasNumber.test(password)) {
    feedback.push('Add at least one number (0-9)');
  } else {
    score += 20;
  }

  if (!PASSWORD_RULES.hasSpecialChar.test(password)) {
    feedback.push('Add at least one special character (!@#$%^&*)');
  } else {
    score += 20;
  }

  // Determine strength level
  let strength: 'weak' | 'fair' | 'good' | 'strong';
  if (score < 40) strength = 'weak';
  else if (score < 60) strength = 'fair';
  else if (score < 80) strength = 'good';
  else strength = 'strong';

  const isValid = feedback.length === 0;

  return {
    isValid,
    strength,
    score,
    feedback,
  };
}

/**
 * Checks if password is too similar to common patterns
 * Prevents passwords like "Password123!" which is common
 */
export function isCommonPassword(password: string): boolean {
  const commonPatterns = [
    /^password/i,
    /^123456/,
    /^qwerty/i,
    /^admin/i,
    /^letmein/i,
    /^welcome/i,
    /^monkey/i,
    /^dragon/i,
  ];

  return commonPatterns.some(pattern => pattern.test(password));
}

/**
 * Full password validation
 * Returns isValid flag and human-readable message
 */
export function validatePassword(
  password: string,
  options: { checkCommon?: boolean } = { checkCommon: true }
): { isValid: boolean; error?: string } {
  const strength = validatePasswordStrength(password);

  if (!strength.isValid) {
    return {
      isValid: false,
      error: `Password too weak: ${strength.feedback.join('. ')}`,
    };
  }

  if (options.checkCommon && isCommonPassword(password)) {
    return {
      isValid: false,
      error: 'This password is too common. Please choose a stronger password.',
    };
  }

  return { isValid: true };
}
