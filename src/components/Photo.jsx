import { srcSet, src } from '../lib/photos.js'

// One responsive photograph. `cover` fills its parent and crops around the subject; otherwise it keeps its shape.
export default function Photo({ photo: p, sizes = '100vw', cover, eager, priority, alt = p.alt, className = '', imgRef }) {
  const w = p.widths.includes(960) ? 960 : p.widths.at(-1)
  return (
    <picture className={`photo ${cover ? 'photo--cover' : ''} ${className}`} style={{ backgroundColor: p.color, aspectRatio: cover ? undefined : `${p.w} / ${p.h}` }}>
      <source type="image/avif" srcSet={srcSet(p, 'avif')} sizes={sizes} />
      <img
        ref={imgRef} src={src(p, w, 'webp')} srcSet={srcSet(p, 'webp')} sizes={sizes} width={p.w} height={p.h} alt={alt}
        loading={eager ? 'eager' : 'lazy'} fetchPriority={priority} decoding="async" draggable="false"
        style={{ objectPosition: `${p.focus[0] * 100}% ${p.focus[1] * 100}%` }}
      />
    </picture>
  )
}
