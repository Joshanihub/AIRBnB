export default function Loading() {
  return (
    <div className="p-6 space-y-6">
      <div className="h-8 w-56 bg-white/10 animate-skeleton rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white/5 rounded-2xl p-5 border border-white/10 space-y-2">
            <div className="h-4 w-1/2 bg-white/10 animate-skeleton rounded" />
            <div className="h-8 w-2/3 bg-white/10 animate-skeleton rounded" />
          </div>
        ))}
      </div>
      <div className="bg-white/5 rounded-2xl border border-white/10 p-5 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 bg-white/5 animate-skeleton rounded-xl" />
        ))}
      </div>
    </div>
  );
}
