export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="border-l-2 border-brand-500 pl-4">
        {eyebrow && (
          <p className="font-mono text-xs uppercase tracking-widest text-accent-700">
            <span className="text-accent-500">//</span> {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}