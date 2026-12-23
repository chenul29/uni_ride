import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { generateTicketNumber } from '../lib/ticket'
import { TicketQrCode } from './TicketQrCode'

type TicketCheckoutProps = {
  walletBalance?: number
  studentAuthenticated?: boolean
  onClose: () => void
  onPurchase: (ticket: TicketDetails) => void | Promise<void>
}

type TicketDetails = {
  route: string
  tickets: number
  payment: string
  total: number
  token: string
  ticketNumber: string
}

type Route = {
  id: string
  starting_point: string
  ending_point: string
  ticket_price: number
}

const PAYMENT_OPTIONS = [
  { value: 'UniRide wallet', label: 'Wallet', hint: 'Instant' },
  { value: 'Pay at university office', label: 'Office', hint: 'Cash desk' },
  { value: 'Pay online by card', label: 'Card', hint: 'Visa / Master' },
] as const

export function TicketCheckout({
  walletBalance,
  studentAuthenticated = true,
  onClose,
  onPurchase,
}: TicketCheckoutProps) {
  const [routes, setRoutes] = useState<Route[]>([])
  const [selectedRouteId, setSelectedRouteId] = useState('')
  const [routesLoading, setRoutesLoading] = useState(true)
  const [routesError, setRoutesError] = useState('')
  const [tickets, setTickets] = useState(1)
  const [payment, setPayment] = useState<string>('UniRide wallet')
  const [ticket, setTicket] = useState<TicketDetails | null>(null)
  const [cardholder, setCardholder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [securityCode, setSecurityCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [purchaseError, setPurchaseError] = useState('')

  const route = routes.find(({ id }) => id === selectedRouteId)
  const routeName = route ? `${route.starting_point} → ${route.ending_point}` : ''
  const total = route ? Number(route.ticket_price) * tickets : 0
  const insufficientWallet =
    studentAuthenticated &&
    payment === 'UniRide wallet' &&
    typeof walletBalance === 'number' &&
    total > walletBalance

  useEffect(() => {
    let active = true

    const loadRoutes = async () => {
      if (!supabase) {
        setRoutesError('Routes are unavailable because Supabase is not configured.')
        setRoutesLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('routes')
        .select('id, starting_point, ending_point, ticket_price')
        .order('created_at', { ascending: true })

      if (!active) return
      if (error) {
        setRoutesError(error.message)
      } else {
        const availableRoutes = (data || []) as Route[]
        setRoutes(availableRoutes)
        setSelectedRouteId(availableRoutes[0]?.id || '')
      }
      setRoutesLoading(false)
    }

    void loadRoutes()
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPurchaseError('')
    if (!route) {
      setPurchaseError('Select an available route before continuing.')
      return
    }
    const ticketNumber = generateTicketNumber()
    const purchasedTicket = {
      route: routeName,
      tickets,
      payment,
      total,
      token: `UR${ticketNumber}`,
      ticketNumber,
    }
    setSubmitting(true)
    try {
      await onPurchase(purchasedTicket)
      setTicket(purchasedTicket)
    } catch (error) {
      setPurchaseError(error instanceof Error ? error.message : 'Could not complete the purchase.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-[#091229]/70 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="relative max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-3xl border border-white/15 bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ticket checkout"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-xl leading-none text-white backdrop-blur-sm transition hover:bg-orange-500"
        >
          ×
        </button>

        {ticket ? (
          <div className="p-7 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-2xl font-extrabold text-emerald-600">
              ✓
            </div>
            <span className="inline-block rounded-full bg-orange-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-orange-600 ring-1 ring-orange-200">
              Booking confirmed
            </span>
            <h2 id="checkout-title" className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0F1D40]">
              Your ride is ready.
            </h2>
            <p className="mt-1 text-sm text-slate-500">Show this QR code or token to the conductor.</p>
            <TicketQrCode token={ticket.token} />
            <div className="booking-token">{ticket.ticketNumber}</div>
            <span className="booking-token-label">Ticket number</span>
            <dl className="booking-summary">
              <div><dt>Route</dt><dd>{ticket.route}</dd></div>
              <div><dt>Tickets</dt><dd>{ticket.tickets}</dd></div>
              <div><dt>Paid from</dt><dd>{ticket.payment}</dd></div>
              <div><dt>Total</dt><dd>LKR {ticket.total.toLocaleString()}</dd></div>
            </dl>
            <button type="button" className="checkout-primary w-full" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            {/* Compact Solar Navy Header */}
            <div
              className="relative overflow-hidden px-6 pb-6 pt-6 text-white sm:px-7"
              style={{
                background:
                  'radial-gradient(circle at 86% 18%, rgba(249, 115, 22, 0.38) 0%, transparent 48%), linear-gradient(130deg, #091229 0%, #0F1D40 58%, #1D4ED8 100%)',
              }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/35 bg-orange-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-orange-200">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                Express Booking
              </span>
              <h2 id="checkout-title" className="mt-2.5 pr-8 text-2xl font-extrabold tracking-tight text-white">
                Book Your Ride
              </h2>
              <p className="mt-1 text-xs text-blue-100/85">
                Pick a route and tap once — your QR boarding pass is ready instantly.
              </p>

              {/* Live Wallet Pill OR Quick Login Banner */}
              {studentAuthenticated && typeof walletBalance === 'number' ? (
                <div className="mt-4 inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md">
                  <span className="text-[11px] font-semibold text-blue-100">Wallet Balance</span>
                  <span className="font-mono text-sm font-extrabold text-orange-300">
                    LKR {walletBalance.toLocaleString()}
                  </span>
                </div>
              ) : (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-orange-400/35 bg-orange-500/15 px-3.5 py-2.5 backdrop-blur-md">
                  <span className="text-xs font-semibold text-orange-100">Sign in to book with your student wallet</span>
                  <a
                    href="/student/login"
                    className="shrink-0 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-extrabold text-white transition hover:bg-orange-600"
                  >
                    Sign in →
                  </a>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
              {/* Step 1: Visual Route Selector */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    1. Select route
                  </span>
                  {routes.length > 0 && (
                    <span className="font-mono text-[11px] font-bold text-blue-600">
                      {routes.length} available
                    </span>
                  )}
                </div>

                {routesLoading ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-xs font-medium text-slate-500">
                    Loading available routes...
                  </div>
                ) : routesError ? (
                  <p className="database-status database-status-error !mt-0" role="alert">
                    {routesError}
                  </p>
                ) : routes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-xs font-medium text-slate-500">
                    No routes are currently available.
                  </div>
                ) : (
                  <div className="grid max-h-[210px] gap-2.5 overflow-y-auto pr-0.5">
                    {routes.map((item) => {
                      const isSelected = selectedRouteId === item.id
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedRouteId(item.id)}
                          className={`group flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                            isSelected
                              ? 'border-orange-500 bg-gradient-to-r from-orange-50/90 to-white shadow-sm'
                              : 'border-slate-200/90 bg-white hover:border-blue-300 hover:bg-blue-50/30'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-[10px] font-extrabold transition ${
                                isSelected
                                  ? 'border-orange-500 bg-orange-500 text-white'
                                  : 'border-slate-300 bg-white text-transparent'
                              }`}
                              aria-hidden="true"
                            >
                              ✓
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[#0F1D40]">
                                <span className="truncate">{item.starting_point}</span>
                                <span className={isSelected ? 'text-orange-500' : 'text-blue-500'}>→</span>
                                <span className="truncate">{item.ending_point}</span>
                              </div>
                              <p className="text-[11px] font-medium text-slate-400">SLIIT Campus Shuttle</p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-3 py-1 font-mono text-xs font-extrabold ${
                              isSelected
                                ? 'bg-orange-500 text-white'
                                : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            LKR {Number(item.ticket_price).toFixed(0)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Step 2: Compact Seats Stepper + Quick Payment Chips */}
              <div className="grid gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/75 p-4">
                {/* Seats Stepper */}
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">2. Seats</p>
                    <p className="text-[11px] text-slate-400">Up to 6 tickets per pass</p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setTickets((count) => Math.max(1, count - 1))}
                      disabled={tickets <= 1}
                      aria-label="Decrease tickets"
                      className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-base font-extrabold text-[#0F1D40] transition hover:bg-blue-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-[2.25rem] text-center font-mono text-sm font-extrabold text-[#0F1D40]" aria-live="polite">
                      {tickets}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTickets((count) => Math.min(6, count + 1))}
                      disabled={tickets >= 6}
                      aria-label="Increase tickets"
                      className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-base font-extrabold text-[#0F1D40] transition hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Payment Method Chips */}
                <div className="border-t border-slate-200/80 pt-3.5">
                  <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    3. Pay with
                  </p>
                  <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
                    {PAYMENT_OPTIONS.map((option) => {
                      const active = payment === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setPayment(option.value)}
                          className={`rounded-xl border-2 px-2.5 py-2.5 text-center transition-all ${
                            active
                              ? 'border-blue-600 bg-blue-600 text-white shadow-cobalt'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                          }`}
                        >
                          <span className="block text-xs font-extrabold">{option.label}</span>
                          <span
                            className={`mt-0.5 block text-[10px] font-medium ${
                              active ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {option.hint}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Optional Card Details — only shown when Card is chosen */}
              {payment === 'Pay online by card' && (
                <fieldset className="card-details">
                  <legend>Card details</legend>
                  <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                    Cardholder name
                    <input
                      value={cardholder}
                      onChange={(event) => setCardholder(event.target.value)}
                      placeholder="Name on card"
                      required
                      className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                    Card number
                    <input
                      value={cardNumber}
                      onChange={(event) => setCardNumber(event.target.value)}
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456"
                      minLength={12}
                      maxLength={19}
                      required
                      className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-medium outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <div className="checkout-fields">
                    <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                      Expiry
                      <input
                        value={expiry}
                        onChange={(event) => setExpiry(event.target.value)}
                        placeholder="MM / YY"
                        maxLength={7}
                        required
                        className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-medium outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                    <label className="grid gap-1.5 text-xs font-bold text-slate-600">
                      CVV
                      <input
                        value={securityCode}
                        onChange={(event) => setSecurityCode(event.target.value)}
                        inputMode="numeric"
                        placeholder="123"
                        maxLength={4}
                        required
                        className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 font-mono text-sm font-medium outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                      />
                    </label>
                  </div>
                </fieldset>
              )}

              {insufficientWallet && (
                <div className="flex items-center gap-2.5 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-orange-800" role="alert">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange-500 text-[11px] font-extrabold text-white">!</span>
                  <span>Insufficient wallet balance (LKR {walletBalance?.toLocaleString()}). Choose Office or Card, or top up your wallet.</span>
                </div>
              )}

              {purchaseError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700" role="alert">
                  {purchaseError}
                </p>
              )}

              {/* Instant Action Bar */}
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <div>
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Total ({tickets} {tickets === 1 ? 'seat' : 'seats'})
                  </span>
                  <strong className="font-mono text-2xl font-extrabold tracking-tight text-[#0F1D40]">
                    LKR {total.toLocaleString()}
                  </strong>
                </div>

                <button
                  type="submit"
                  disabled={routesLoading || !route || submitting}
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 text-sm font-extrabold text-white shadow-solar transition-all hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none"
                >
                  {submitting ? 'Booking seat...' : 'Book Now'}
                  {!submitting && <span aria-hidden="true">→</span>}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  )
}
