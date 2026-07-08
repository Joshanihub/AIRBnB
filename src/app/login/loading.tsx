export default function Loading() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="h-10 w-32 bg-surface-200 animate-skeleton rounded-lg mx-auto" />
          <div className="h-5 w-48 bg-surface-200 animate-skeleton rounded mx-auto" />
        </div>
        <div className="bg-white rounded-2xl border border-surface-200 p-8 space-y-4 shadow-sm">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-1/3 bg-surface-200 animate-skeleton rounded" />
              <div className="h-11 bg-surface-200 animate-skeleton rounded-lg" />
            </div>
          ))}
          <div className="h-11 bg-surface-200 animate-skeleton rounded-xl mt-2" />
        </div>
      </div>
    </div>
  );
}
