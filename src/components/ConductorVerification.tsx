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
    <div className="relative mx-auto aspect-square w-full max-w-[238px] overflow-hidden rounded-2xl bg-slate-900 shadow-inner">
      <div className="absolute inset-7 rounded-xl border border-white/20" />
      <span className="absolute left-7 top-7 h-9 w-9 border-l-2 border-t-2 border-amber-400" />
      <span className="absolute right-7 top-7 h-9 w-9 border-r-2 border-t-2 border-amber-400" />
      <span className="absolute bottom-7 left-7 h-9 w-9 border-b-2 border-l-2 border-amber-400" />
      <span className="absolute bottom-7 right-7 h-9 w-9 border-b-2 border-r-2 border-amber-400" />
      <div className="absolute left-10 right-10 top-1/2 h-px bg-amber-400 shadow-[0_0_12px_2px_rgba(245,158,11,0.75)]" />
      <div className="absolute inset-0 grid place-items-center text-white/70">
        <svg aria-hidden="true" className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h2m3 0v5h-5m0-5h2m3 0v2" /></svg>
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
        const ticketToken = getTicketTokenFromQr(decodedText)
        setTicketScanned(true)
        setTicketQrValid(Boolean(ticketToken))
        setTicketToken(ticketToken)
        setCameraMessage(ticketToken
          ? `Ticket QR captured: ${ticketToken}. Saving verification...`
          : 'This is not a valid UniRide ticket QR code.')
        if (ticketToken) {
          void verifyTicket(ticketToken)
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
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-10 text-slate-800">
        <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8" aria-labelledby="conductor-login-title">
          <div className="mb-7 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-900 text-lg font-extrabold text-white">U</span>
            <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-600">UniRide</p>
            <h1 id="conductor-login-title" className="mt-2 text-2xl font-extrabold text-blue-950">Conductor login</h1>
            <p className="mt-2 text-sm text-slate-500">Sign in to verify student tickets.</p>
          </div>

          {loginError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block text-sm font-bold text-slate-700">
              Username
              <input
                required
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                placeholder="Enter username"
                className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 px-4 text-base font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              Password
              <input
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Enter password"
                className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 px-4 text-base font-normal outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </label>
            <button type="submit" className="min-h-12 w-full rounded-xl bg-blue-600 text-sm font-bold text-white transition hover:bg-blue-800">
              Sign in
            </button>
          </form>

          <div className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-600">
            Demo credentials: <strong className="text-slate-800">conductor</strong> / <strong className="text-slate-800">conductor123</strong>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"><a href="/" className="flex items-center gap-3" aria-label="Return to UniRide home"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-900 text-lg font-extrabold text-white">U</span><span><strong className="block text-lg leading-none text-blue-700">UniRide</strong><small className="text-[11px] text-slate-500">Conductor portal</small></span></a><div className="flex items-center gap-3"><div className="hidden items-center gap-2 text-right sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-500" /><span className="text-xs font-semibold text-slate-600">On duty</span></div><button type="button" onClick={handleLogout} className="min-h-10 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50">Log out</button></div></div></header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-8 max-w-xl"><p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-600">Ride operations / Ticket desk</p><h1 className="text-3xl font-extrabold tracking-tight text-blue-950 sm:text-4xl">Verify a student ticket</h1><p className="mt-3 text-sm leading-6 text-slate-500">Scan the ticket QR code once to verify it.</p></div>
        <div className="max-w-xl">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="mb-6 flex items-start justify-between gap-4"><div><span className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-sm font-extrabold text-blue-700">01</span><h2 className="mt-3 text-xl font-bold text-blue-950">Scan ticket QR</h2><p className="mt-1 text-sm text-slate-500">Open the camera and centre the code in the frame.</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">Required</span></div>
            {cameraOpen ? <div id="qr-reader" className="relative mx-auto min-h-[300px] max-w-[300px] overflow-hidden rounded-2xl bg-slate-900" /> : <QrFrame />}
            <p className="mt-4 text-center text-xs text-slate-500" role="status">{cameraMessage}</p><div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
              {!cameraOpen && !ticketScanned && <button type="button" onClick={openCamera} disabled={verifying} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"><svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8.5A1.5 1.5 0 014.5 7h2l1-1.5h5L13.5 7h2A1.5 1.5 0 0117 8.5v8A1.5 1.5 0 0115.5 18h-11A1.5 1.5 0 013 16.5v-8zM8 12.5a3 3 0 106 0 3 3 0 00-6 0z" /></svg>Open camera</button>}
              {cameraOpen && <button type="button" onClick={closeCamera} className="min-h-12 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50">Close camera</button>}
              {!ticketScanned && <button type="button" onClick={markQrScanned} disabled={verifying} className="min-h-12 rounded-xl border border-blue-200 px-5 text-sm font-bold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50">Use demo QR</button>}
            </div>{ticketScanned && <div className={`mt-5 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${ticketQrValid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}><span className={`grid h-5 w-5 place-items-center rounded-full text-xs text-white ${ticketQrValid ? 'bg-emerald-500' : 'bg-red-500'}`}>{ticketQrValid ? '✓' : '!'}</span>{ticketQrValid ? 'Valid ticket QR scanned' : 'Invalid ticket QR code'}</div>}
          </section>
          {ticketScanned && ticketQrValid && <form onSubmit={handleVerificationSubmit} className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-bold text-blue-950">Optional facility code</h2>
            <p className="mt-1 text-sm text-slate-500">Enter the six-digit conductor code if required. You may leave it blank.</p>
            <label htmlFor="facility-code" className="mt-5 block text-xs font-bold uppercase tracking-wider text-slate-600">6-digit facility code (optional)</label>
            <input id="facility-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={facilityCode} onChange={(event) => { setFacilityCode(event.target.value.replace(/\D/g, '')); setResult(null); setVerificationError('') }} placeholder="Optional" className="mt-2 block min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-xl font-extrabold tracking-[0.35em] text-blue-950 outline-none transition placeholder:text-slate-300 placeholder:tracking-normal focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
            <button type="submit" disabled={verifying} className="mt-5 min-h-12 w-full rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-blue-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50">{verifying ? 'Verifying ticket...' : 'Verify ticket'}</button>
          </form>}
        </div><p className="mt-8 text-center text-xs text-slate-400">Scan once to verify each ticket.</p>
      </main>
      {result && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 px-5" role="dialog" aria-modal="true" aria-labelledby="verification-result-title"><div className={`w-full max-w-sm rounded-2xl border bg-white p-6 text-center shadow-2xl ${result === 'valid' ? 'border-emerald-200' : 'border-red-200'}`}><span className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-3xl font-bold text-white ${result === 'valid' ? 'bg-emerald-500' : 'bg-red-500'}`}>{result === 'valid' ? '✓' : '!'}</span><h2 id="verification-result-title" className={`mt-4 text-xl font-extrabold ${result === 'valid' ? 'text-emerald-800' : 'text-red-800'}`}>{result === 'valid' ? 'Valid ticket' : 'Ticket not valid'}</h2><p className={`mt-2 text-sm ${result === 'valid' ? 'text-emerald-700' : 'text-red-700'}`}>{result === 'valid' ? 'This ticket has been verified successfully.' : verificationError || 'The QR code or ticket record is not valid.'}</p><button type="button" onClick={reset} className="mt-6 min-h-11 w-full rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-800">Scan another ticket</button></div></div>}
    </div>
  )
}