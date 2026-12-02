export default function SectionTitle({ eyebrow, title, action, as: Heading = 'h2' }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div className="border-l-2 border-brand-500 pl-4">
        {eyebrow && (
          <p className="mb-0.5 font-mono text-xs uppercase tracking-widest text-accent-700">
            <span className="text-accent-500">//</span> {eyebrow}
          </p>
        )}
        <Heading className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</Heading>
      </div>
      {action}
    </div>
  )
}