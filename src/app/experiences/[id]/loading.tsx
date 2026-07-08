export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="h-8 w-2/3 bg-surface-200 animate-skeleton rounded-lg" />
      <div className="h-5 w-1/2 bg-surface-200 animate-skeleton rounded" />
      <div className="h-[480px] bg-surface-200 animate-skeleton rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-6 w-1/2 bg-surface-200 animate-skeleton rounded" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-4 bg-surface-200 animate-skeleton rounded" style={{ width: `${70 + Math.random() * 25}%` }} />
          ))}
        </div>
        <div className="h-64 bg-surface-200 animate-skeleton rounded-2xl" />
      </div>
    </div>
  );
}
