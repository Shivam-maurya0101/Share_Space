export function ResourceSpecifications({ specs }: { specs: Record<string, string> }) {
  return (
    <dl className="divide-y-2 divide-ink border-2 border-ink bg-white">
      {Object.entries(specs).map(([key, value]) => (
        <div key={key} className="grid grid-cols-2 gap-2 px-3 py-2 text-sm">
          <dt className="font-mono text-xs uppercase tracking-widest text-ink/50">{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
