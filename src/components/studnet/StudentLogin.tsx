import { FormEvent, useState } from 'react'
import { supabase } from '../../lib/supabase'

interface StudentLoginProps {
  mode?: 'login' | 'register'
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function StudentLogin({ mode = 'login' }: StudentLoginProps) {
  const isRegistering = mode === 'register'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const normalizedEmail = email.trim().toLowerCase()
  const emailIsValid = emailPattern.test(normalizedEmail)
  const passwordRequirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'At least one uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'At least one lowercase letter', met: /[a-z]/.test(password) },
    { label: 'At least one number', met: /\d/.test(password) },
    { label: 'At least one special symbol', met: /[^A-Za-z0-9]/.test(password) },
  ]
  const passwordIsValid = passwordRequirements.every((requirement) => requirement.met)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!emailIsValid) {
      setError('Please enter a valid email address.')
      return
    }

    if (!passwordIsValid) {
      setError('Please meet all password requirements.')
      return
    }

    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      if (isRegistering) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { data: { full_name: fullName.trim() } },
        })
        if (signUpError || !data.user) throw signUpError || new Error('Could not create account.')

        setMessage(
          data.session
            ? 'Account created successfully. You can now sign in.'
            : 'Account created. Check your email to confirm your account, then sign in.',
        )
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password })
        if (signInError) throw signInError
        setMessage('Signed in successfully.')
        window.location.href = '/'
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="transit-dot-grid min-h-screen bg-[#F6F8FC] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left Solar Transit Brand Panel */}
          <section
            className="relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between"
            style={{
              background:
                'radial-gradient(circle at 86% 18%, rgba(249, 115, 22, 0.38) 0%, transparent 48%), radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.5) 0%, transparent 55%), linear-gradient(155deg, #091229 0%, #0F1D40 60%, #1E3A8A 100%)',
            }}
          >
            <div className="transit-dark-grid pointer-events-none absolute inset-0 opacity-35" />

            <div className="relative z-10">
              <a href="/" className="inline-flex items-center gap-3" aria-label="Return to UniRide home">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 text-lg font-extrabold text-white shadow-solar">
                  U
                </span>
                <div>
                  <span className="block text-xl font-extrabold tracking-tight">
                    Uni<span className="text-orange-400">Ride</span>
                  </span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
                    SLIIT Kandy Mobility
                  </span>
                </div>
              </a>
            </div>

            <div className="relative z-10 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/35 bg-orange-500/15 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-orange-200">
                Student travel made simple
              </span>
              <h1 className="max-w-sm text-4xl font-extrabold leading-[1.12] tracking-tight">
                Your campus ride starts{' '}
                <span className="text-orange-400">here.</span>
              </h1>
              <p className="max-w-sm text-sm leading-6 text-blue-100/90">
                Book rides, manage your digital balance, and board campus buses with instant QR passes from one clean place.
              </p>

              {/* Mini route card decoration */}
              <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between text-xs font-semibold text-blue-100">
                  <span>Starter Student Wallet</span>
                  <span className="font-mono font-extrabold text-orange-300">LKR 1,000</span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-blue-400 to-orange-400" />
                </div>
              </div>
            </div>

            <p className="relative z-10 text-xs font-medium text-blue-200/80">
              Safe, reliable travel for SLIIT Kandy students.
            </p>
          </section>

          {/* Right Form Panel */}
          <section className="p-6 sm:p-10">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <a href="/" className="flex items-center gap-2.5 text-lg font-extrabold text-[#0F1D40]" aria-label="Return to UniRide home">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 text-sm text-white">U</span>
                UniRide
              </a>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-orange-600">Student portal</span>
            </div>

            <div className="mb-7">
              <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-blue-700 ring-1 ring-blue-200/80">
                Student portal
              </span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F1D40]">
                {isRegistering ? 'Create your account' : 'Welcome back'}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {isRegistering
                  ? 'Join UniRide and make your daily campus trips easier.'
                  : 'Sign in to manage your rides and student wallet.'}
              </p>
            </div>

            {(message || error) && (
              <div
                className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium ${
                  error
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
                role="status"
              >
                {error || message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegistering && (
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Full name
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your full name"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
              )}
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                University email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@university.edu"
                  autoComplete="email"
                  aria-invalid={email.length > 0 && !emailIsValid}
                  className={`mt-2 h-12 w-full rounded-xl border bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:bg-white focus:ring-4 focus:ring-blue-100 ${
                    email.length > 0 && !emailIsValid
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-slate-200 focus:border-blue-600'
                  }`}
                />
                {email.length > 0 && !emailIsValid && (
                  <p className="mt-1.5 text-xs font-medium normal-case tracking-normal text-red-600" role="alert">
                    Please enter a valid email address.
                  </p>
                )}
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
                <input
                  required
                  type="password"
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  aria-describedby="password-requirements"
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
                <div
                  id="password-requirements"
                  className="mt-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5 text-xs font-normal normal-case tracking-normal"
                  aria-label="Password requirements"
                >
                  <p className="mb-1.5 font-bold text-slate-700">Password must include:</p>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    {passwordRequirements.map((requirement) => (
                      <li
                        key={requirement.label}
                        className={`flex items-center gap-1.5 ${
                          requirement.met ? 'font-semibold text-emerald-600' : 'text-slate-500'
                        }`}
                      >
                        <span className="font-bold" aria-hidden="true">
                          {requirement.met ? '✓' : '○'}
                        </span>
                        {requirement.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </label>
              {isRegistering && (
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Confirm password
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-extrabold text-white shadow-solar transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Please wait...' : isRegistering ? 'Create account' : 'Sign in'}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              {isRegistering ? 'Already have an account?' : 'New to UniRide?'}{' '}
              <a
                href={isRegistering ? '/student/login' : '/student/register'}
                className="font-bold text-blue-600 transition hover:text-orange-600"
              >
                {isRegistering ? 'Sign in' : 'Create an account'}
              </a>
            </p>
            <a
              href="/"
              className="mt-4 block text-center text-xs font-semibold text-slate-400 transition hover:text-blue-600"
            >
              ← Back to home
            </a>
          </section>
        </div>
      </div>
    </main>
  )
}
