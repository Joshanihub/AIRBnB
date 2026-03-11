'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Heart, Globe } from 'lucide-react';

interface Props {
  onAccept: () => void;
  onDecline?: () => void;
}

export const CommunityCommitment: React.FC<Props> = ({ onAccept, onDecline }) => {
  return (
    <div className="glass-panel max-w-xl mx-auto p-8 rounded-[32px] border border-bnb-silver/15 shadow-2xl">
      <div className="mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-bnb-accent/15 border border-bnb-accent/20 flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 text-bnb-accent" />
        </div>
        <h2 className="text-2xl font-bold text-bnb-cream mb-3">Our Community Commitment</h2>
        <p className="text-bnb-silver/60 leading-relaxed text-sm">
          To build a world where anyone can belong anywhere, we ask you to commit to the following:
        </p>
      </div>

      <div className="space-y-4 mb-8">
        <div className="p-5 bg-bnb-silver/5 border border-bnb-silver/10 rounded-2xl flex items-start gap-4">
          <div className="w-8 h-8 rounded-xl bg-bnb-accent/15 flex items-center justify-center shrink-0 mt-0.5">
            <Heart className="w-4 h-4 text-bnb-accent" />
          </div>
          <div>
            <p className="font-semibold text-bnb-cream text-sm mb-1">Treat everyone with respect</p>
            <p className="text-xs text-bnb-silver/60 leading-relaxed">
              Regardless of race, religion, national origin, ethnicity, disability, sex, gender identity, sexual orientation, or age.
            </p>
          </div>
        </div>

        <div className="p-5 bg-bnb-silver/5 border border-bnb-silver/10 rounded-2xl flex items-start gap-4">
          <div className="w-8 h-8 rounded-xl bg-bnb-accent/15 flex items-center justify-center shrink-0 mt-0.5">
            <Globe className="w-4 h-4 text-bnb-accent" />
          </div>
          <div>
            <p className="font-semibold text-bnb-cream text-sm mb-1">Welcome all guests equally</p>
            <p className="text-xs text-bnb-silver/60 leading-relaxed">
              Ensure every person who contacts you feels welcome, regardless of their background or identity.
            </p>
          </div>
        </div>

        <div className="border-l-4 border-bnb-accent pl-4 py-1">
          <p className="italic text-sm text-bnb-silver/70">
          &ldquo;I agree to treat everyone in the community with respect, and without judgment or bias.&rdquo;
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Button onClick={onAccept} variant="primary" className="w-full h-12 font-bold">
          Accept and Continue
        </Button>
        <button
          type="button"
          onClick={onDecline}
          className="text-sm font-semibold text-bnb-silver/50 hover:text-bnb-silver transition-colors underline"
        >
          Decline and Logout
        </button>
      </div>

      <p className="mt-5 text-[11px] text-center text-bnb-silver/40 px-4 leading-relaxed">
        By clicking Accept, you also agree to our{' '}
        <span className="underline cursor-pointer hover:text-bnb-silver transition-colors">Anti-Discrimination Policy</span>{' '}
        and{' '}
        <span className="underline cursor-pointer hover:text-bnb-silver transition-colors">Terms of Service</span>.
      </p>
    </div>
  );
};
