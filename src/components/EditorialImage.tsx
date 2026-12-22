import { ImageIcon } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
export function EditorialImage({
  src,
  alt,
  className,
  ...props
}: ComponentProps<'img'>) {
  const [failed, setFailed] = useState<string>()
  if (!src || failed === src)
    return (
      <span
        aria-hidden="true"
        className={`${className} grid place-items-center bg-muted text-muted-foreground`}
      >
        <ImageIcon className="w-1/5 max-w-10 opacity-50" />
      </span>
    )
  return (
    <img
      {...props}
      src={src}
      alt={alt ?? ''}
      className={className}
      onError={() => setFailed(src)}
    />
  )
}
