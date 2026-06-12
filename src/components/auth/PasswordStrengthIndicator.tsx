'use client';

import { useMemo } from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
  showDetails?: boolean;
}

export function PasswordStrengthIndicator({
  password,
  showDetails = true,
}: PasswordStrengthIndicatorProps) {
  const strength = useMemo(() => {
    if (!password) return { score: 0, strength: 'none' as const, percentage: 0 };

    let score = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    };

    Object.values(checks).forEach(check => {
      if (check) score += 20;
    });

    let strengthLabel: 'weak' | 'fair' | 'good' | 'strong';
    if (score < 40) strengthLabel = 'weak';
    else if (score < 60) strengthLabel = 'fair';
    else if (score < 80) strengthLabel = 'good';
    else strengthLabel = 'strong';

    return {
      score,
      strength: strengthLabel,
      percentage: score,
      checks,
    };
  }, [password]);

  const strengthColor = {
    none: 'bg-bnb-silver/20',
    weak: 'bg-red-500/20',
    fair: 'bg-orange-500/20',
    good: 'bg-yellow-500/20',
    strong: 'bg-green-500/20',
  };

  const strengthTextColor = {
    none: 'text-bnb-silver/60',
    weak: 'text-red-400',
    fair: 'text-orange-400',
    good: 'text-yellow-400',
    strong: 'text-green-400',
  };

  const strengthBorder = {
    none: 'border-bnb-silver/20',
    weak: 'border-red-500/30',
    fair: 'border-orange-500/30',
    good: 'border-yellow-500/30',
    strong: 'border-green-500/30',
  };

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-bnb-silver/60">Password Strength</span>
        <span className={`text-xs font-semibold uppercase tracking-widest ${strengthTextColor[strength.strength]}`}>
          {strength.strength}
        </span>
      </div>

      <div className={`h-2 bg-bnb-silver/10 rounded-full overflow-hidden border ${strengthBorder[strength.strength]}`}>
        <div
          className={`h-full transition-all duration-300 ${strengthColor[strength.strength]}`}
          style={{ width: `${strength.percentage}%` }}
        />
      </div>

      {showDetails && strength.checks && (
        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div className={`flex items-center gap-1.5 ${strength.checks.length ? 'text-green-400' : 'text-bnb-silver/50'}`}>
            {strength.checks.length ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Min 8 characters</span>
          </div>
          <div className={`flex items-center gap-1.5 ${strength.checks.uppercase ? 'text-green-400' : 'text-bnb-silver/50'}`}>
            {strength.checks.uppercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Uppercase (A-Z)</span>
          </div>
          <div className={`flex items-center gap-1.5 ${strength.checks.lowercase ? 'text-green-400' : 'text-bnb-silver/50'}`}>
            {strength.checks.lowercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Lowercase (a-z)</span>
          </div>
          <div className={`flex items-center gap-1.5 ${strength.checks.number ? 'text-green-400' : 'text-bnb-silver/50'}`}>
            {strength.checks.number ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Number (0-9)</span>
          </div>
          <div className={`flex items-center gap-1.5 col-span-2 ${strength.checks.special ? 'text-green-400' : 'text-bnb-silver/50'}`}>
            {strength.checks.special ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
            <span>Special char (!@#$%^&*)</span>
          </div>
        </div>
      )}
    </div>
  );
}
