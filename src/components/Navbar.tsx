import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

/**
 * Navbar Component
 * Modern frosted-glass navigation bar with Solar Blue & Orange identity
 */
export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [student, setStudent] = useState<User | null>(null)
  const [profileName, setProfileName] = useState('')
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('')

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  useEffect(() => {
    if (!supabase) return
    const client = supabase

    client.auth.getUser().then(({ data }) => setStudent(data.user))
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      setStudent(session?.user ?? null)
    })

    return () => authListener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !student) {
      setProfileName('')
      setProfilePhotoUrl('')
      return
    }

    let active = true
    supabase
      .from('students')
      .select('full_name, photo_url')
      .eq('auth_user_id', student.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active && data) {
          setProfileName(data.full_name || '')
          setProfilePhotoUrl(data.photo_url || '')
        }
      })
    return () => {
      active = false
    }
  }, [student?.id, student?.user_metadata?.full_name])

  const handleSignOut = async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Could not sign out:', error.message)
      return
    }
    setIsMenuOpen(false)
    window.location.href = '/'
  }

  const studentName = profileName || student?.user_metadata?.full_name || student?.email?.split('@')[0] || 'Student'
  const avatarUrl = profilePhotoUrl || String(student?.user_metadata?.avatar_url || '')
  const studentInitial = studentName.charAt(0).toUpperCase()

  const handleNavClick = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
      setIsMenuOpen(false)
    }
  }

  const MenuIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )

  const CloseIcon = () => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  )

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-6">
          {/* Logo and Brand */}
          <a href="/" className="group flex items-center gap-3">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-orange-500 shadow-cobalt transition-transform duration-200 group-hover:scale-105">
              <span className="text-sm font-extrabold text-white">U</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-500" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#0F1D40]">
              Uni<span className="text-blue-600">Ride</span>
            </span>
          </a>

          {/* Navigation Links - Desktop */}
          <div className="hidden items-center gap-7 md:flex">
            {[
              { id: 'home', label: 'Home' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'features', label: 'Features' },
              { id: 'feedback', label: 'Feedback' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="text-sm font-semibold text-slate-600 transition-colors duration-200 hover:text-blue-600"
              >
                {item.label}
              </button>
            ))}
            <a
              href="/tracking"
              className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3.5 py-1.5 text-sm font-semibold text-orange-600 ring-1 ring-orange-200/70 transition-colors duration-200 hover:bg-orange-500 hover:text-white"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              Live Bus
            </a>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {student ? (
              <div className="hidden items-center gap-3 sm:flex">
                <a
                  href="/student/profile"
                  className="group flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3.5 transition-all hover:border-blue-300 hover:shadow-sm"
                  aria-label="Open student profile"
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover ring-2 ring-orange-100" />
                  ) : (
                    <div
                      className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-orange-500 text-xs font-extrabold text-white"
                      aria-hidden="true"
                    >
                      {studentInitial}
                    </div>
                  )}
                  <div className="max-w-[140px] text-left">
                    <p className="truncate text-xs font-bold text-[#0F1D40] group-hover:text-blue-600">{studentName}</p>
                    <p className="truncate text-[10px] text-slate-500">{student.email}</p>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <a
                href="/student/login"
                className="hidden items-center gap-2 rounded-full bg-[#0F1D40] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-blue-600 hover:shadow-cobalt sm:inline-flex"
              >
                Login
                <span aria-hidden="true" className="text-orange-400">→</span>
              </a>
            )}

            <button
              onClick={toggleMenu}
              className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 md:hidden"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="space-y-2 border-t border-slate-200/80 py-4 md:hidden">
            {[
              { id: 'home', label: 'Home' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'features', label: 'Features' },
              { id: 'feedback', label: 'Feedback' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="block w-full rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-600"
              >
                {item.label}
              </button>
            ))}
            <a
              href="/tracking"
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50"
            >
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Live Bus Tracking
            </a>
            {student ? (
              <div className="mt-3 border-t border-slate-200 pt-3">
                <div className="mb-3 flex items-center gap-3 px-2">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div
                      className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-orange-500 text-sm font-bold text-white"
                      aria-hidden="true"
                    >
                      {studentInitial}
                    </div>
                  )}
                  <a
                    href="/student/profile"
                    className="min-w-0"
                    onClick={() => setIsMenuOpen(false)}
                    aria-label="Open student profile"
                  >
                    <p className="truncate text-sm font-bold text-[#0F1D40]">{studentName}</p>
                    <p className="truncate text-xs text-slate-500">{student.email}</p>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="block w-full rounded-xl border border-blue-600 px-4 py-2.5 text-center text-sm font-bold text-blue-600 transition-colors hover:bg-blue-600 hover:text-white"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <a
                href="/student/login"
                className="mt-2 block w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-center text-sm font-bold text-white shadow-sm"
              >
                Login
              </a>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
