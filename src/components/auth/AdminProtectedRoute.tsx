import { Loader2, Lock, LogIn } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiService } from '../../services/api'
import { AuthModal } from '../AuthModal'

interface AdminProtectedRouteProps {
  children: React.ReactNode
}

export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({
  children,
}) => {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [loggedIn, setLoggedIn] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  const checkAccess = async () => {
    if (!apiService.isCustomerLoggedIn()) {
      setLoggedIn(false)
      setIsAdmin(false)
      setChecking(false)
      return
    }
    setLoggedIn(true)
    const cached = apiService.getCustomerUser()
    if (cached) {
      setIsAdmin(Boolean(cached.is_admin))
      setChecking(false)
      return
    }
    const profile = await apiService.getCustomerProfile()
    if (profile) {
      apiService.setCustomerUser(profile)
      setIsAdmin(Boolean(profile.is_admin))
    } else {
      setLoggedIn(false)
      setIsAdmin(false)
    }
    setChecking(false)
  }

  useEffect(() => {
    checkAccess()
  }, [])

  if (checking) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-background text-foreground flex items-center justify-center"
      >
        <Loader2 className="w-7 h-7 animate-spin text-brand" />
      </div>
    )
  }

  if (!loggedIn || !isAdmin) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center p-4 transition-colors duration-200"
      >
        <div className="max-w-md w-full bg-card rounded-surface border border-border/80 p-8 shadow-overlay text-center space-y-5 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-surface bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto shadow-xs">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-black text-foreground">
              {loggedIn ? 'عدم دسترسی به پنل مدیریت' : 'ورود به حساب کاربری'}
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {loggedIn
                ? 'حساب کاربری فعلی شما دسترسی مدیریت ندارد. لطفاً با حساب مدیریتی (ایمیل مدیر) وارد شوید.'
                : 'برای ورود به فروشگاه و پنل مدیریت از یک حساب واحد با ایمیل و رمز عبور استفاده کنید.'}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (loggedIn && !isAdmin) {
                  apiService.removeCustomerToken()
                }
                setIsAuthOpen(true)
              }}
              className="flex-1 h-10 px-4 rounded-control bg-primary hover:bg-primary-hover text-primary-foreground font-black text-xs duration-motion active:scale-[0.98] shadow-control flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>ورود با حساب کاربری</span>
            </button>

            <Link
              to="/"
              className="h-10 px-4 rounded-control border border-border/60 bg-secondary hover:bg-muted text-xs font-bold text-foreground duration-motion active:scale-[0.98] flex items-center justify-center gap-1.5"
            >
              <span>صفحه اصلی فروشگاه</span>
            </Link>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthOpen}
          initialMode="login"
          onClose={() => setIsAuthOpen(false)}
          onSuccess={(profile) => {
            setIsAuthOpen(false)
            if (profile?.is_admin) {
              apiService.setCustomerUser(profile)
              setLoggedIn(true)
              setIsAdmin(true)
            } else {
              setLoggedIn(true)
              setIsAdmin(false)
              navigate('/', { replace: true })
            }
          }}
        />
      </div>
    )
  }

  return <>{children}</>
}
