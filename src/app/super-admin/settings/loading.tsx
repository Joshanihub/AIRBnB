export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <div className="h-8 w-64 bg-white/10 animate-skeleton rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-3">
            <div className="h-4 w-3/4 bg-white/10 animate-skeleton rounded" />
            <div className="h-8 w-1/2 bg-white/10 animate-skeleton rounded" />
          </div>
        ))}
      </div>
      <div className="bg-white/5 rounded-2xl border border-white/10 p-5 space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-4 py-3 border-b border-white/5">
            <div className="h-4 w-1/4 bg-white/10 animate-skeleton rounded" />
            <div className="h-4 w-1/3 bg-white/10 animate-skeleton rounded" />
            <div className="h-4 w-1/5 bg-white/10 animate-skeleton rounded ml-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
