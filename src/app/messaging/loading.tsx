export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-6rem)] flex gap-4 px-4 py-4">
      <div className="w-80 bg-white rounded-2xl border border-surface-200 p-4 space-y-3">
        <div className="h-10 bg-surface-200 animate-skeleton rounded-lg" />
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex gap-3 py-2">
            <div className="w-10 h-10 rounded-full bg-surface-200 animate-skeleton shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-surface-200 animate-skeleton rounded" />
              <div className="h-3 w-1/2 bg-surface-200 animate-skeleton rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex-1 bg-white rounded-2xl border border-surface-200 animate-skeleton" />
    </div>
  );
}
