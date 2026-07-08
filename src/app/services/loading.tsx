export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="h-9 w-48 bg-surface-200 animate-skeleton rounded-lg" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
            <div className="h-52 bg-surface-200 animate-skeleton" />
            <div className="p-4 space-y-3">
              <div className="h-5 w-4/5 bg-surface-200 animate-skeleton rounded" />
              <div className="h-4 w-3/5 bg-surface-200 animate-skeleton rounded" />
              <div className="flex items-center justify-between pt-1">
                <div className="h-4 w-1/4 bg-surface-200 animate-skeleton rounded" />
                <div className="h-6 w-1/3 bg-surface-200 animate-skeleton rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
