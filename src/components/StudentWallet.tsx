import { useState } from 'react'
import { TicketQrCode } from './TicketQrCode'

type WalletTicket = {
  route: string
  tickets: number
  payment: string
  total: number
  token: string
  ticketNumber: string
}

type PurchaseHistoryEntry = WalletTicket & {
  date: string
  time: string
  status: string
}

type StudentWalletProps = {
  ticket: WalletTicket
  history: PurchaseHistoryEntry[]
  balance: number
  onClose: () => void
  onDone: () => Promise<void>
}

export function StudentWallet({ ticket, history, balance, onClose, onDone }: StudentWalletProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showHistory, setShowHistory] = useState(false)

  const handleDone = async () => {
    setSaving(true)
    setError('')

    try {
      await onDone()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save wallet transaction.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-[#091229]/70 p-4 backdrop-blur-md"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="relative max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-3xl border border-white/15 bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-title"
      >
        {/* Top Boarding Pass Header */}
        <div
          className="relative overflow-hidden px-6 pb-6 pt-6 text-white"
          style={{
            background:
              'radial-gradient(circle at 86% 18%, rgba(249, 115, 22, 0.4) 0%, transparent 48%), linear-gradient(135deg, #091229 0%, #0F1D40 58%, #1D4ED8 100%)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student wallet"
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-xl leading-none text-white backdrop-blur-sm transition hover:bg-orange-500"
          >
            ×
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-300 ring-1 ring-emerald-400/35">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Ready to board
            </span>
          </div>

          <h2 id="wallet-title" className="mt-3 pr-8 text-xl font-extrabold tracking-tight text-white">
            {ticket.route}
          </h2>
          <p className="mt-1 text-xs text-blue-100/85">
            Show this boarding pass QR to the conductor when entering the bus.
          </p>
        </div>

        {/* Perforated Boarding Pass Body */}
        <div className="relative px-6 pb-6 pt-5">
          {/* Decorative side ticket notches */}
          <span className="pointer-events-none absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#091229]/70" aria-hidden="true" />
          <span className="pointer-events-none absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#091229]/70" aria-hidden="true" />

          {/* QR Code & Token Front and Center */}
          <div className="flex flex-col items-center text-center">
            <TicketQrCode token={ticket.token} />

            <div className="mt-3 inline-flex items-center gap-2.5 rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 px-5 py-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-600">Token</span>
              <span className="font-mono text-xl font-extrabold tracking-[0.22em] text-[#0F1D40]">
                {ticket.ticketNumber}
              </span>
            </div>
          </div>

          {/* Compact 3-Column Ride Summary */}
          <dl className="mt-5 grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/80 py-3 text-center">
            <div className="px-2">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Seats</dt>
              <dd className="mt-0.5 font-mono text-sm font-extrabold text-[#0F1D40]">{ticket.tickets}</dd>
            </div>
            <div className="px-2">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Paid via</dt>
              <dd className="mt-0.5 truncate text-xs font-bold text-blue-700">{ticket.payment}</dd>
            </div>
            <div className="px-2">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</dt>
              <dd className="mt-0.5 font-mono text-sm font-extrabold text-orange-600">
                LKR {ticket.total.toLocaleString()}
              </dd>
            </div>
          </dl>

          {/* Compact Live Wallet Balance Strip */}
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Wallet balance
              </span>
              <strong className="font-mono text-base font-extrabold text-[#0F1D40]">
                LKR {balance.toLocaleString()}
              </strong>
            </div>
            {balance <= 100 && (
              <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-extrabold text-orange-700" role="alert">
                Low balance
              </span>
            )}
          </div>

          {/* Collapsible Recent Rides */}
          {history.length > 0 && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowHistory((open) => !open)}
                className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-blue-600"
              >
                <span>Recent rides ({history.length})</span>
                <span>{showHistory ? 'Hide ▲' : 'Show ▼'}</span>
              </button>

              {showHistory && (
                <div className="mt-2 grid max-h-40 gap-2 overflow-y-auto pr-0.5">
                  {history.map((entry) => (
                    <div
                      key={entry.token}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <strong className="block truncate font-bold text-[#0F1D40]">{entry.route}</strong>
                        <span className="text-[10px] text-slate-400">{entry.date} · {entry.time}</span>
                      </div>
                      <div className="shrink-0 text-right">
                        <strong className="block font-mono font-bold text-blue-700">
                          LKR {entry.total.toLocaleString()}
                        </strong>
                        <span className="text-[10px] font-bold text-emerald-600">{entry.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleDone}
            disabled={saving}
            className="mt-5 min-h-12 w-full rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-sm font-extrabold text-white shadow-cobalt transition hover:brightness-105 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Done'}
          </button>
        </div>
      </section>
    </div>
  )
}
