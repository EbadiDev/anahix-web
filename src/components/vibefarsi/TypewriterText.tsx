import type React from 'react'
import { useEffect, useState } from 'react'

interface TypewriterTextProps {
  words: string[]
  typingSpeed?: number
  deletingSpeed?: number
  pauseDuration?: number
  className?: string
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  words,
  typingSpeed = 100,
  deletingSpeed = 50,
  pauseDuration = 2000,
  className = '',
}) => {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [currentText, setCurrentText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (reduced || !words.length) return

    const fullWord = words[currentWordIndex % words.length]

    let timer: ReturnType<typeof setTimeout>

    if (isDeleting) {
      timer = setTimeout(() => {
        setCurrentText((prev) => prev.slice(0, -1))
        if (currentText === '') {
          setIsDeleting(false)
          setCurrentWordIndex((prev) => (prev + 1) % words.length)
        }
      }, deletingSpeed)
    } else {
      timer = setTimeout(() => {
        setCurrentText(fullWord.slice(0, currentText.length + 1))
        if (currentText === fullWord) {
          timer = setTimeout(() => {
            setIsDeleting(true)
          }, pauseDuration)
        }
      }, typingSpeed)
    }

    return () => clearTimeout(timer)
  }, [
    reduced,
    currentText,
    isDeleting,
    currentWordIndex,
    words,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  ])

  if (!words.length) return null
  return (
    <span
      className={`inline-grid max-w-full align-bottom font-black ${className}`}
    >
      {[...new Set(words)].map((word) => (
        <span
          key={word}
          aria-hidden="true"
          className="invisible [grid-area:1/1] [overflow-wrap:anywhere] pe-2"
        >
          {word}
        </span>
      ))}
      <span className="sr-only">{words.join('، ')}</span>
      <span
        aria-hidden="true"
        className="[grid-area:1/1] [overflow-wrap:anywhere] pe-2"
      >
        {reduced ? words[0] : currentText}
        {!reduced && (
          <span className="inline-block w-0.5 h-[0.9em] bg-current ms-1 animate-pulse" />
        )}
      </span>
    </span>
  )
}
