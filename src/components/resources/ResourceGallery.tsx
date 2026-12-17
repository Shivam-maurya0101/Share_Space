import { useState } from 'react'

export function ResourceGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0)
  return (
    <div>
      <img
        src={images[active]}
        alt={`${name} photograph ${active + 1}`}
        className="aspect-[4/3] w-full border-2 border-ink object-cover"
      />
      {images.length > 1 ? (
        <div className="mt-2 flex gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show photograph ${index + 1}`}
              className={`h-16 w-20 overflow-hidden border-2 ${index === active ? 'border-cobalt' : 'border-ink'}`}
              onClick={() => setActive(index)}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
