export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="h-9 w-56 bg-surface-200 animate-skeleton rounded-lg" />
      <div className="h-5 w-1/3 bg-surface-200 animate-skeleton rounded" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-surface-200 p-6 space-y-3 shadow-sm">
            <div className="h-5 w-2/5 bg-surface-200 animate-skeleton rounded" />
            <div className="h-4 w-3/4 bg-surface-200 animate-skeleton rounded" />
            <div className="h-4 w-1/2 bg-surface-200 animate-skeleton rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
