export default function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass glass-card animate-pulse overflow-hidden">
          <div className="aspect-[4/3] bg-slate-200/70" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-slate-200/80" />
            <div className="h-4 w-4/5 rounded bg-slate-200/80" />
            <div className="h-5 w-1/4 rounded bg-slate-200/80" />
          </div>
        </div>
      ))}
    </div>
  )
}