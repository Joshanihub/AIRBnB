'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';

interface Props {
  onAccept: () => void;
}

export const CommunityCommitment: React.FC<Props> = ({ onAccept }) => {
  return (
    <div className="max-w-xl mx-auto p-8 bg-white rounded-bnb shadow-floating border border-surface-border">
      <div className="mb-8 text-center">
        <span className="text-4xl mb-4 block">🤝</span>
        <h2 className="text-2xl font-bold mb-4">Our Community Commitment</h2>
        <p className="text-brand-gray leading-relaxed text-lg">
          To build a world where anyone can belong anywhere, we ask you to commit to the following:
        </p>
      </div>

      <div className="space-y-6 mb-8 text-brand-dark">
        <div className="p-4 bg-brand-light rounded-lg">
          <p className="font-semibold mb-1">Treat everyone with respect</p>
          <p className="text-sm text-brand-gray">Regardless of race, religion, national origin, ethnicity, disability, sex, gender identity, sexual orientation, or age.</p>
        </div>

        <p className="italic text-sm text-brand-gray border-l-4 border-brand-primary pl-4">
          "I agree to treat everyone in the community with respect, and without judgment or bias."
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Button onClick={onAccept} variant="primary" className="w-full">
          Accept and Continue
        </Button>
        <button className="text-sm font-semibold underline text-brand-gray hover:text-brand-dark transition-colors">
          Decline and Logout
        </button>
      </div>

      <p className="mt-6 text-[11px] text-center text-brand-gray px-8">
        By clicking Accept, you also agree to our <span className="underline">Anti-Discrimination Policy</span> and <span className="underline">Terms of Service</span>.
      </p>
    </div>
  );
};
