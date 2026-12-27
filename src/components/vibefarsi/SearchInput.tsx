import { Loader2, Search, X } from 'lucide-react'
import type React from 'react'
import { useEffect, useRef, useState } from 'react'

export interface SearchInputProps {
  id?: string
  value: string
  onChange: (value: string) => void
  onSearch?: (value: string) => void
  placeholder?: string
  debounceMs?: number
  className?: string
  inputClassName?: string
  size?: 'sm' | 'md'
  loading?: boolean
  ariaLabel?: string
}

export const SearchInput: React.FC<SearchInputProps> = ({
  id,
  value,
  onChange,
  onSearch,
  placeholder = 'جستجو...',
  debounceMs = 350,
  className = '',
  inputClassName = '',
  size = 'md',
  loading = false,
  ariaLabel = 'جستجو',
}) => {
  const [internalVal, setInternalVal] = useState(value)
  const isFirstMount = useRef(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastEmittedRef = useRef<string>(value)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const onSearchRef = useRef(onSearch)
  onSearchRef.current = onSearch

  // Keep internal state in sync if parent changes value externally
  useEffect(() => {
    if (value !== lastEmittedRef.current) {
      setInternalVal(value)
      lastEmittedRef.current = value
    }
  }, [value])

  // Debounced auto-search
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false
      return
    }

    if (internalVal === lastEmittedRef.current) return

    if (debounceMs <= 0) {
      lastEmittedRef.current = internalVal
      onChangeRef.current(internalVal)
      onSearchRef.current?.(internalVal)
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      lastEmittedRef.current = internalVal
      onChangeRef.current(internalVal)
      onSearchRef.current?.(internalVal)
    }, debounceMs)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [internalVal, debounceMs])

  const handleManualSubmit = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    lastEmittedRef.current = internalVal
    onChangeRef.current(internalVal)
    onSearchRef.current?.(internalVal)
  }

  const handleClear = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setInternalVal('')
    lastEmittedRef.current = ''
    onChangeRef.current('')
    onSearchRef.current?.('')
  }

  const isSm = size === 'sm'
  const heightClass = isSm ? 'h-8 text-xs' : 'h-9 text-xs'
  const btnSize = isSm ? 'w-6 h-6' : 'w-7 h-7'
  const iconSize = isSm ? 'size-3.5' : 'size-4'

  return (
    <search
      aria-label={ariaLabel}
      className={`relative isolate flex items-center w-full ${className}`}
    >
      {/* Right Search Action Button */}
      <button
        type="button"
        onClick={() => handleManualSubmit()}
        aria-label="اجرای جستجو"
        title="اجرای جستجو (یا اینتر)"
        className={`absolute z-10 right-1.5 flex items-center justify-center ${btnSize} rounded-control text-muted-foreground hover:text-brand hover:bg-brand/10 transition-colors cursor-pointer select-none`}
      >
        {loading ? (
          <Loader2 className={`${iconSize} animate-spin text-brand`} />
        ) : (
          <Search className={iconSize} />
        )}
      </button>

      {/* Input Field */}
      <input
        data-glass="field"
        type="text"
        inputMode="search"
        id={id}
        aria-label={ariaLabel}
        enterKeyHint="search"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
            event.preventDefault()
            event.stopPropagation()
            handleManualSubmit()
          }
        }}
        value={internalVal}
        onChange={(e) => setInternalVal(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${heightClass} pr-8 pl-8 rounded-control border border-border/60 bg-muted/20 text-foreground placeholder:text-muted-foreground outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 transition-all font-sans ${inputClassName}`}
      />

      {/* Left Clear Button when typing */}
      {internalVal && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="پاک کردن متن جستجو"
          title="پاک کردن متن"
          className={`absolute z-10 left-1.5 flex items-center justify-center ${btnSize} rounded-control text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer select-none`}
        >
          <X className={iconSize} />
        </button>
      )}
    </search>
  )
}
