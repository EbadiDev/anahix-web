import { Moon, Sun } from 'lucide-react'
import type React from 'react'
import { useTheme } from '../hooks/useTheme'

export const ThemeToggle: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`h-9 w-9 rounded-control border-line bg-card hover:bg-muted text-foreground duration-motion ease-motion active:scale-[0.98] flex items-center justify-center transition-all shadow-control cursor-pointer ${className}`}
      title={theme === 'dark' ? 'تغییر به تم روشن' : 'تغییر به تم تاریک'}
      aria-label="تغییر تم"
      aria-pressed={theme === 'light'}
    >
      {theme === 'dark' ? (
        <Sun className="theme-icon h-4 w-4 text-brand transition-all" />
      ) : (
        <Moon className="theme-icon h-4 w-4 text-foreground transition-all" />
      )}
      <span className="sr-only">تغییر تم</span>
    </button>
  )
}
