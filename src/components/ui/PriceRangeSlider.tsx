interface PriceRangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  step?: number;
  currency?: string;
}

export function PriceRangeSlider({
  min,
  max,
  value,
  onChange,
  step = 500,
  currency = 'KES',
}: PriceRangeSliderProps) {
  const [low, high] = value;
  const pctLow  = ((low  - min) / (max - min)) * 100;
  const pctHigh = ((high - min) / (max - min)) * 100;

  return (
    <div className="space-y-4">
      {/* Track + dual thumbs */}
      <div className="relative h-1.5 rounded-full bg-white/10">
        {/* Active range track — brand orange, NOT blue */}
        <div
          className="absolute h-full bg-brand rounded-full"
          style={{ left: `${pctLow}%`, right: `${100 - pctHigh}%` }}
        />

        {/* Low thumb */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          onChange={(e) => onChange([Math.min(Number(e.target.value), high - step), high])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label="Minimum price"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={low}
          aria-valuetext={`${currency} ${low.toLocaleString()}`}
        />

        {/* High thumb */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          onChange={(e) => onChange([low, Math.max(Number(e.target.value), low + step)])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label="Maximum price"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={high}
          aria-valuetext={`${currency} ${high.toLocaleString()}`}
        />

        {/* Visual thumb indicators */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-brand border-2 border-white shadow-md pointer-events-none"
          style={{ left: `calc(${pctLow}% - 8px)` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-brand border-2 border-white shadow-md pointer-events-none"
          style={{ left: `calc(${pctHigh}% - 8px)` }}
        />
      </div>

      {/* Value display */}
      <div className="flex items-center justify-between text-sm">
        <div className="px-3 py-1.5 bg-white/5 rounded-xl border border-white/10">
          <span className="text-bnb-silver/40 text-xs">{currency} </span>
          <span className="font-bold text-bnb-cream">{low.toLocaleString()}</span>
        </div>
        <span className="text-bnb-silver/30 text-xs">–</span>
        <div className="px-3 py-1.5 bg-white/5 rounded-xl border border-white/10">
          <span className="text-bnb-silver/40 text-xs">{currency} </span>
          <span className="font-bold text-bnb-cream">{high.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}
