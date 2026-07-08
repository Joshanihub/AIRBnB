export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="h-8 w-48 bg-surface-200 animate-skeleton rounded-lg" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-1/3 bg-surface-200 animate-skeleton rounded" />
              <div className="h-11 bg-surface-200 animate-skeleton rounded-lg" />
            </div>
          ))}
          <div className="h-12 w-full bg-surface-200 animate-skeleton rounded-xl mt-6" />
        </div>
        <div className="h-80 bg-surface-200 animate-skeleton rounded-2xl" />
      </div>
    </div>
  );
}
