export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-surface-200 animate-skeleton" />
        <div className="space-y-2">
          <div className="h-6 w-40 bg-surface-200 animate-skeleton rounded" />
          <div className="h-4 w-32 bg-surface-200 animate-skeleton rounded" />
        </div>
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-surface-200 p-5 space-y-3">
            <div className="h-5 w-1/3 bg-surface-200 animate-skeleton rounded" />
            <div className="h-4 w-2/3 bg-surface-200 animate-skeleton rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
