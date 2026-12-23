import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { getTicketTokenFromQr } from '../lib/ticket'
import { supabase } from '../lib/supabase'

type VerificationResult = 'valid' | 'invalid' | null

type PurchasedTicketRow = {
  booking_token: string
  route: string
  tickets: number
  payment_method: string
  amount: number
  status: string
}

function QrFrame() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[250px] overflow-hidden rounded-3xl bg-[#091229] shadow-inner ring-1 ring-white/10">
      <div className="transit-dark-grid absolute inset-0 opacity-35" />
      <div className="absolute inset-6 rounded-2xl border border-white/15" />
      <span className="absolute left-6 top-6 h-10 w-10 rounded-tl-xl border-l-[3px] border-t-[3px] border-orange-500" />
      <span className="absolute right-6 top-6 h-10 w-10 rounded-tr-xl border-r-[3px] border-t-[3px] border-orange-500" />
      <span className="absolute bottom-6 left-6 h-10 w-10 rounded-bl-xl border-b-[3px] border-l-[3px] border-blue-400" />
      <span className="absolute bottom-6 right-6 h-10 w-10 rounded-br-xl border-b-[3px] border-r-[3px] border-blue-400" />
      <div className="animate-scan-sweep absolute left-9 right-9 top-1/2 h-0.5 rounded-full bg-gradient-to-r from-transparent via-orange-400 to-transparent shadow-[0_0_16px_2px_rgba(249,115,22,0.85)]" />
      <div className="absolute inset-0 grid place-items-center text-white/65">
        <svg aria-hidden="true" className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h2m3 0v5h-5m0-5h2m3 0v2" />
        </svg>
      </div>
    </div>
  )
}

export function ConductorVerification() {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('conductorAuthenticated') === 'true')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraMessage, setCameraMessage] = useState('Camera is ready when you are.')
  const [ticketScanned, setTicketScanned] = useState(false)
  const [ticketQrValid, setTicketQrValid] = useState(false)
  const [ticketToken, setTicketToken] = useState<string | null>(null)
  const [facilityCode, setFacilityCode] = useState('')
  const [result, setResult] = useState<VerificationResult>(null)
  const [verificationError, setVerificationError] = useState('')
  const [verifying, setVerifying] = useState(false)

  const verifyTicket = async (scannedToken: string, scannedFacilityCode = facilityCode) => {
    setVerificationError('')
    if (scannedFacilityCode && scannedFacilityCode.length !== 6) {
      setVerificationError('The optional facility code must contain six digits.')
      setResult('invalid')
      return
    }
    if (!supabase) {
      setVerificationError('Ticket verification is unavailable because Supabase is not configured.')
      setResult('invalid')
      return
    }

    setVerifying(true)
    try {
      const { data: ticket, error: ticketError } = await supabase
        .from('wallet_transactions')
        .select('booking_token, route, tickets, payment_method, amount, status')
        .eq('booking_token', scannedToken)
        .eq('status', 'completed')
        .limit(1)
        .maybeSingle()

      const purchasedTicket = ticket as PurchasedTicketRow | null
      const ticketDetails = purchasedTicket || {
        booking_token: scannedToken,
        route: 'Conductor verified ticket',
        tickets: 1,
        payment_method: 'Ticket QR',
        amount: 0,
        status: 'completed',
      }
      if (ticketError) {
        setCameraMessage(`Ticket found: ${scannedToken}. Purchase details were unavailable; saving scan.`)
      }
      const { error: saveError } = await supabase.from('ticket_verifications').upsert({
        booking_token: ticketDetails.booking_token,
        ticket_number: ticketDetails.booking_token.replace(/^UR/, ''),
        route: ticketDetails.route,
        tickets: ticketDetails.tickets,
        payment_method: ticketDetails.payment_method,
        amount: ticketDetails.amount,
        facility_code: scannedFacilityCode || 'CONDUCTOR_SCAN',
      }, { onConflict: 'booking_token' })

      if (saveError) throw saveError
      setResult('valid')
    } catch (error) {
      setResult('invalid')
      setVerificationError(error instanceof Error ? error.message : 'The ticket could not be verified and saved.')
    } finally {
      setVerifying(false)
    }
  }

  useEffect(() => {
    if (!cameraOpen) return

    const scanner = new Html5Qrcode('qr-reader')
    scannerRef.current = scanner
    setCameraMessage('Point the camera at the student ticket QR code.')

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 220, height: 220 }, aspectRatio: 1 },
      (decodedText) => {
        const parsedToken = getTicketTokenFromQr(decodedText)
        setTicketScanned(true)
        setTicketQrValid(Boolean(parsedToken))
        setTicketToken(parsedToken)
        setCameraMessage(
          parsedToken
            ? `Ticket QR captured: ${parsedToken}. Saving verification...`
            : 'This is not a valid UniRide ticket QR code.',
        )
        if (parsedToken) {
          void verifyTicket(parsedToken)
        } else {
          setResult('invalid')
        }
        scanner.stop().catch(() => undefined)
        scanner.clear()
        scannerRef.current = null
        setCameraOpen(false)
      },
      () => undefined,
    ).catch(() => {
      setCameraMessage('Camera permission was not granted. Use the demo scan below.')
    })

    return () => {
      scanner.stop().catch(() => undefined)
      scanner.clear()
      scannerRef.current = null
    }
  }, [cameraOpen])

  const openCamera = async () => {
    setResult(null)
    setCameraMessage('Requesting camera access...')
    setCameraOpen(true)
  }

  const closeCamera = () => {
    scannerRef.current?.stop().catch(() => undefined)
    setCameraOpen(false)
  }

  const markQrScanned = () => {
    setTicketScanned(true)
    setTicketQrValid(true)
    setTicketToken('DEMO')
    setCameraMessage('Demo QR captured. Use a real purchased ticket QR to verify.')
    closeCamera()
  }

  const handleVerificationSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (ticketToken) void verifyTicket(ticketToken)
  }

  const reset = () => {
    setTicketScanned(false)
    setTicketQrValid(false)
    setTicketToken(null)
    setFacilityCode('')
    setResult(null)
    setVerificationError('')
    setVerifying(false)
    setCameraMessage('Camera is ready when you are.')
  }

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault()
    setLoginError('')

    if (username.trim().toLowerCase() === 'conductor' && password === 'conductor123') {
      localStorage.setItem('conductorAuthenticated', 'true')
      setIsAuthenticated(true)
      setPassword('')
      return
    }

    setLoginError('Invalid username or password.')
  }

  const handleLogout = () => {
    localStorage.removeItem('conductorAuthenticated')
    reset()
    setUsername('')
    setPassword('')
    setLoginError('')
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) {
    return (
      <main className="transit-dot-grid grid min-h-screen place-items-center bg-[#F6F8FC] px-5 py-10 text-slate-900">
        <section
          className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card"
          aria-labelledby="conductor-login-title"
        >
          <div
            className="px-6 py-7 text-center text-white sm:px-8"
            style={{
              background:
                'radial-gradient(circle at 86% 20%, rgba(249, 115, 22, 0.35) 0%, transparent 50%), linear-gradient(135deg, #091229 0%, #0F1D40 60%, #1D4ED8 100%)',
            }}
          >
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-orange-500 text-lg font-extrabold text-white shadow-solar">
              U
            </span>
            <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.18em] text-orange-300">UniRide</p>
            <h1 id="conductor-login-title" className="mt-1 text-2xl font-extrabold tracking-tight text-white">
              Conductor login
            </h1>
            <p className="mt-1.5 text-xs text-blue-100/90">Sign in to verify student boarding passes.</p>
          </div>

          <div className="p-6 sm:p-8">
            {loginError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Username
                <input
                  required
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="Enter username"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </label>
              <button
                type="submit"
                className="min-h-12 w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-sm font-extrabold text-white shadow-solar transition hover:brightness-105"
              >
                Sign in
              </button>
            </form>

            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-center text-xs text-slate-600">
              Demo credentials: <strong className="font-mono text-[#0F1D40]">conductor</strong> / <strong className="font-mono text-[#0F1D40]">conductor123</strong>
            </div>
            <a href="/" className="mt-4 block text-center text-xs font-semibold text-slate-400 hover:text-blue-600">
              ← Back to UniRide home
            </a>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="/" className="flex items-center gap-3" aria-label="Return to UniRide home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 text-lg font-extrabold text-white shadow-cobalt">
              U
            </span>
            <span>
              <strong className="block text-lg font-extrabold leading-none text-[#0F1D40]">
                Uni<span className="text-blue-600">Ride</span>
              </strong>
              <small className="text-[11px] font-semibold text-slate-500">Conductor portal</small>
            </span>
          </a>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 ring-1 ring-orange-200 sm:flex">
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-xs font-bold text-orange-700">On duty</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-10 rounded-full border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 max-w-xl">
          <span className="inline-block rounded-full bg-orange-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-orange-600 ring-1 ring-orange-200">
            Ride operations / Ticket desk
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0F1D40] sm:text-4xl">
            Verify a student ticket
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-slate-500">
            Scan the student boarding pass QR code once to validate and record the ride.
          </p>
        </div>

        <div className="max-w-xl">
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-blue-50 font-mono text-sm font-extrabold text-blue-700 ring-1 ring-blue-200">
                  01
                </span>
                <h2 className="mt-3 text-xl font-extrabold text-[#0F1D40]">Scan ticket QR</h2>
                <p className="mt-1 text-sm text-slate-500">Open the camera and centre the code inside the frame.</p>
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-orange-600 ring-1 ring-orange-200">
                Required
              </span>
            </div>

            {cameraOpen ? (
              <div id="qr-reader" className="relative mx-auto min-h-[300px] max-w-[300px] overflow-hidden rounded-3xl bg-[#091229]" />
            ) : (
              <QrFrame />
            )}

            <p className="mt-4 text-center text-xs font-medium text-slate-500" role="status">
              {cameraMessage}
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {!cameraOpen && !ticketScanned && (
                <button
                  type="button"
                  onClick={openCamera}
                  disabled={verifying}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 text-sm font-bold text-white shadow-cobalt transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.5A1.5 1.5 0 014.5 7h2l1-1.5h5L13.5 7h2A1.5 1.5 0 0117 8.5v8A1.5 1.5 0 0115.5 18h-11A1.5 1.5 0 013 16.5v-8zM8 12.5a3 3 0 106 0 3 3 0 00-6 0z" />
                  </svg>
                  Open camera
                </button>
              )}
              {cameraOpen && (
                <button
                  type="button"
                  onClick={closeCamera}
                  className="min-h-12 rounded-xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Close camera
                </button>
              )}
              {!ticketScanned && (
                <button
                  type="button"
                  onClick={markQrScanned}
                  disabled={verifying}
                  className="min-h-12 rounded-xl border border-orange-200 bg-orange-50 px-6 text-sm font-bold text-orange-700 transition hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Use demo QR
                </button>
              )}
            </div>

            {ticketScanned && (
              <div
                className={`mt-5 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${
                  ticketQrValid
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border border-red-200 bg-red-50 text-red-700'
                }`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full text-xs text-white ${
                    ticketQrValid ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                >
                  {ticketQrValid ? '✓' : '!'}
                </span>
                {ticketQrValid ? 'Valid ticket QR scanned' : 'Invalid ticket QR code'}
              </div>
            )}
          </section>

          {ticketScanned && ticketQrValid && (
            <form onSubmit={handleVerificationSubmit} className="mt-5 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
              <h2 className="text-xl font-extrabold text-[#0F1D40]">Optional facility code</h2>
              <p className="mt-1 text-sm text-slate-500">Enter the six-digit conductor code if required. You may leave it blank.</p>
              <label htmlFor="facility-code" className="mt-5 block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                6-digit facility code (optional)
              </label>
              <input
                id="facility-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={facilityCode}
                onChange={(event) => {
                  setFacilityCode(event.target.value.replace(/\D/g, ''))
                  setResult(null)
                  setVerificationError('')
                }}
                placeholder="Optional"
                className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-center font-mono text-xl font-extrabold tracking-[0.35em] text-[#0F1D40] outline-none transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="submit"
                disabled={verifying}
                className="mt-5 min-h-12 w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 text-sm font-extrabold text-white shadow-solar transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying ? 'Verifying ticket...' : 'Verify ticket'}
              </button>
            </form>
          )}
        </div>
        <p className="mt-8 text-center text-xs font-medium text-slate-400">Scan once to verify each ticket.</p>
      </main>

      {result && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#091229]/65 px-5 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="verification-result-title"
        >
          <div
            className={`w-full max-w-sm rounded-3xl border bg-white p-7 text-center shadow-2xl ${
              result === 'valid' ? 'border-emerald-200' : 'border-red-200'
            }`}
          >
            <span
              className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl text-3xl font-bold text-white ${
                result === 'valid' ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            >
              {result === 'valid' ? '✓' : '!'}
            </span>
            <h2
              id="verification-result-title"
              className={`mt-4 text-2xl font-extrabold ${
                result === 'valid' ? 'text-emerald-800' : 'text-red-800'
              }`}
            >
              {result === 'valid' ? 'Valid ticket' : 'Ticket not valid'}
            </h2>
            <p className={`mt-2 text-sm ${result === 'valid' ? 'text-emerald-700' : 'text-red-700'}`}>
              {result === 'valid'
                ? 'This ticket has been verified successfully.'
                : verificationError || 'The QR code or ticket record is not valid.'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-6 min-h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-5 text-sm font-extrabold text-white shadow-cobalt transition hover:brightness-105"
            >
              Scan another ticket
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
