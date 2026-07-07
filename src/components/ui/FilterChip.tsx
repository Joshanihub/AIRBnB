import { cn } from '@/lib/utils';

interface FilterChipProps {
  label: string;
  active?: boolean;
  count?: number;
  onToggle?: () => void;
  onRemove?: () => void;
}

export function FilterChip({ label, active = false, count, onToggle, onRemove }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium',
        'border transition-all duration-150 cursor-pointer select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
        // Active state: brand orange — NOT blue/purple
        active
          ? 'bg-brand/10 text-brand border-brand'
          : 'bg-white/5 text-bnb-silver/70 border-white/10 hover:border-brand/50 hover:text-brand',
      )}
    >
      {label}
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] rounded-full font-bold',
            active ? 'bg-brand text-white' : 'bg-white/10 text-bnb-silver/60'
          )}
        >
          {count}
        </span>
      )}
      {active && onRemove && (
        <span
          role="button"
          aria-label={`Remove ${label} filter`}
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-0.5 text-brand/60 hover:text-brand leading-none cursor-pointer"
        >
          ×
        </span>
      )}
    </button>
  );
}
