import { Minus, Plus, Trash2 } from 'lucide-react'
import type React from 'react'
import { toPersianDigits } from '../../utils/formatters'

interface QuantitySelectorProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  allowZero?: boolean
  className?: string
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  value,
  onChange,
  min = 0,
  max = 99,
  size = 'md',
  allowZero = true,
  className = '',
}) => {
  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (value > min) {
      onChange(value - 1)
    }
  }

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (value < max) {
      onChange(value + 1)
    }
  }

  const isAtMin = value <= Math.max(min, allowZero ? 0 : 1)
  const isDeleteAction = value === 1 && allowZero && min === 0

  const heightClasses = {
    sm: 'h-8 px-1 text-xs',
    md: 'h-9 px-1 text-xs',
    lg: 'h-11 px-1.5 text-sm',
  }

  const btnSizes = {
    sm: 'w-8 h-full',
    md: 'w-9 h-full',
    lg: 'w-10 h-full',
  }

  return (
    <div
      data-quantity=""
      dir="ltr"
      onClick={(e) => e.stopPropagation()}
      className={`inline-flex items-center justify-between rounded-control border border-border/80 bg-muted/60 text-foreground shadow-control duration-motion ease-motion select-none ${heightClasses[size]} ${className}`}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={isAtMin}
        title={isDeleteAction ? 'حذف از سبد خرید' : 'کاهش تعداد'}
        aria-label={isDeleteAction ? 'حذف از سبد خرید' : 'کاهش تعداد'}
        data-action={isDeleteAction ? 'remove' : 'decrease'}
        className={`quantity-action ${btnSizes[size]}`}
      >
        {isDeleteAction ? (
          <Trash2 className="w-3.5 h-3.5" />
        ) : (
          <Minus className="w-3.5 h-3.5" />
        )}
      </button>

      <span className="min-w-[28px] text-center font-black font-sans text-foreground px-1">
        {toPersianDigits(value)}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={value >= max}
        title="افزایش تعداد"
        aria-label="افزایش تعداد"
        data-action="increase"
        className={`quantity-action ${btnSizes[size]}`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
