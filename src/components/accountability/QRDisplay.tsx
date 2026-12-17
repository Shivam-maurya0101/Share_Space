export function QRDisplay({ value }: { value: string }) {
  const cells = value.split('').map((char, index) => {
    const on = (char.charCodeAt(0) + index) % 3 !== 0
    return on
  })
  return (
    <div className="inline-block border-2 border-ink bg-white p-3">
      <div className="grid grid-cols-8 gap-0.5" aria-hidden>
        {Array.from({ length: 64 }).map((_, index) => (
          <span
            key={index}
            className={`h-3 w-3 ${cells[index % cells.length] ? 'bg-ink' : 'bg-white'}`}
          />
        ))}
      </div>
      <p className="mt-2 text-center font-mono text-xs">{value}</p>
    </div>
  )
}
