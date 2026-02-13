import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { clsx } from 'clsx';
import Link from 'next/link';

interface GatedFeatureProps {
  featureCode: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}

export const GatedFeature: React.FC<GatedFeatureProps> = ({
  featureCode,
  children,
  fallback,
  className
}) => {
  const { hasFeature, isLoading } = useSubscription();

  if (isLoading) return <div className="animate-pulse bg-white/5 h-10 rounded-xl" />;

  const access = hasFeature(featureCode);

  if (access) {
    return <div className={className}>{children}</div>;
  }

  if (fallback) return <>{fallback}</>;

  return (
    <div className={clsx("relative group cursor-not-allowed", className)}>
      <div className="opacity-40 pointer-events-none filter blur-[1px]">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm rounded-2xl">
        <Link href="/pricing" className="flex flex-col items-center gap-2 p-4 text-center">
            <div className="w-10 h-10 rounded-full bg-bnb-accent flex items-center justify-center text-white shadow-lg">
                <Lock size={16} />
            </div>
            <p className="text-[10px] font-bold text-bnb-cream uppercase tracking-widest">Upgrade to Unlock</p>
            <p className="text-[8px] text-bnb-silver/60 uppercase">{featureCode.replace(/_/g, ' ')}</p>
        </Link>
      </div>
    </div>
  );
};

export const PlanBadge: React.FC<{ planName?: string }> = ({ planName }) => {
    if (!planName || planName === 'Free' || planName === 'Starter') return null;

    return (
        <div className="flex items-center gap-1.5 px-3 py-1 bg-bnb-accent/10 border border-bnb-accent/20 rounded-full">
            <Sparkles size={10} className="text-bnb-accent fill-bnb-accent" />
            <span className="text-[9px] font-black text-bnb-accent uppercase tracking-widest">{planName}</span>
        </div>
    );
}
