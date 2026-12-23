/**
 * Hero Component
 * Creative Solar Blue & Orange editorial hero with floating live boarding pass preview
 */
export function Hero({ onBookRide }: { onBookRide: () => void }) {
  const handleHowItWorks = () => {
    const element = document.getElementById('how-it-works')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <section id="home" className="relative overflow-hidden bg-[#091229]">
      {/* Campus photography backdrop */}
      <img
        src="/images/campus.jpg"
        alt="SLIIT Kandy campus building"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />

      {/* Solar Blue & Orange Horizon Gradient Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 82% 22%, rgba(249, 115, 22, 0.34) 0%, transparent 45%), radial-gradient(circle at 14% 86%, rgba(37, 99, 235, 0.45) 0%, transparent 52%), linear-gradient(110deg, rgba(9, 18, 41, 0.94) 0%, rgba(15, 29, 64, 0.84) 55%, rgba(15, 29, 64, 0.72) 100%)',
        }}
      />

      {/* Subtle architectural dot pattern */}
      <div className="transit-dark-grid absolute inset-0 opacity-40" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left Editorial Column */}
          <div className="space-y-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-orange-400/35 bg-orange-500/15 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-orange-200">
                SLIIT Kandy Student Transport
              </span>
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
              Your university ride,{' '}
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">
                made simple.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
              Book your campus shuttle in seconds, pay effortlessly from your digital student wallet, and board with a clean QR pass.
            </p>

            {/* Primary Solar Orange CTA + Glass Secondary CTA */}
            <div className="flex flex-col gap-3.5 pt-2 sm:flex-row sm:items-center">
              <button
                onClick={onBookRide}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-sm font-extrabold text-white shadow-solar transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
              >
                Book a Ride
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              <button
                onClick={handleHowItWorks}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-200 hover:border-white/50 hover:bg-white/15"
              >
                How It Works
              </button>
            </div>

            {/* Clean Trust Strip */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-300">
              <div className="flex items-center gap-2.5">
                <span className="flex -space-x-2">
                  {['AK', 'DM', 'SR'].map((init, i) => (
                    <span
                      key={init}
                      className={`grid h-7 w-7 place-items-center rounded-full border-2 border-[#0F1D40] text-[10px] font-extrabold text-white ${
                        i === 1 ? 'bg-orange-500' : 'bg-blue-600'
                      }`}
                    >
                      {init}
                    </span>
                  ))}
                </span>
                <span className="font-medium text-slate-200">Trusted by 2,000+ SLIIT Kandy students</span>
              </div>
              <span className="hidden h-4 w-px bg-white/20 sm:block" />
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-blue-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                15 ACTIVE ROUTES
              </div>
            </div>
          </div>

          {/* Right Creative Glass Boarding Pass Preview */}
          <div className="relative hidden lg:block">
            <div className="animate-subtle-float relative rounded-3xl border border-white/15 bg-white/10 p-6 text-white shadow-2xl backdrop-blur-xl">
              {/* Top Route Header */}
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
                    Campus Express · Route 04
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold tracking-tight text-white">
                    Kandy City → SLIIT Campus
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  On Time
                </span>
              </div>

              {/* Minimalist Route Timeline Visual */}
              <div className="my-5 rounded-2xl border border-white/10 bg-[#091229]/60 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>Clock Tower</span>
                  <span className="font-mono text-orange-400">ETA 4 min</span>
                  <span>North Campus</span>
                </div>
                <div className="relative mt-3 flex items-center">
                  <span className="h-3 w-3 rounded-full bg-blue-500 ring-4 ring-blue-500/25" />
                  <div className="relative mx-1 h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-blue-500 to-orange-500" />
                  </div>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-orange-500 text-[11px] font-bold text-white shadow-solar">
                    →
                  </span>
                  <div className="mx-1 h-1 w-1/4 rounded-full bg-white/15" />
                  <span className="h-3 w-3 rounded-full border-2 border-white/60 bg-transparent" />
                </div>
              </div>

              {/* Perforated Ticket Footer */}
              <div className="flex items-center justify-between border-t border-dashed border-white/20 pt-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-white p-1.5 text-[#0F1D40]">
                    <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor" aria-hidden="true">
                      <path d="M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm11-2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h3v3h-2v-1h-1v-2zm-4 2h2v3h-2v-3zm4 2h3v1h-3v-1z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">Digital Pass</p>
                    <p className="font-mono text-base font-extrabold tracking-widest text-white">UR · 4829</p>
                  </div>
                </div>
                <a
                  href="/tracking"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-500"
                >
                  Track live
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
