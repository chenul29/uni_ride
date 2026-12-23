/**
 * Features Component
 * Modern asymmetric Bento Grid with Solar Blue & Orange transit micro-visuals
 */

export function Features() {
  return (
    <section id="features" className="relative bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center sm:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-orange-600">
            Built for Campus Life
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F1D40] sm:text-4xl lg:text-5xl">
            Everything You Need for Easier Campus Travel
          </h2>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            Clean, fast, and reliable tools crafted around how SLIIT students commute every day.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Bento 1 — Easy Booking (Wide 7 cols) */}
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#F8FAFF] to-white p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-card md:col-span-7">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="max-w-md">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-cobalt">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-extrabold tracking-tight text-[#0F1D40]">
                  Easy Booking
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Book your university bus quickly and conveniently with just a few taps — clear fares, instant confirmation, zero queues.
                </p>
              </div>

              {/* Mini route fare pill preview */}
              <div className="shrink-0 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm sm:w-52">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600">Popular Route</span>
                <p className="mt-1 text-sm font-bold text-[#0F1D40]">Kandy → Campus</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="font-mono text-xs font-extrabold text-orange-600">LKR 150</span>
                  <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-bold text-white">Instant</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bento 2 — Digital Balance (5 cols) */}
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#0F1D40] to-[#1D4ED8] p-8 text-white shadow-card transition-all duration-300 hover:-translate-y-1 md:col-span-5">
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-35 blur-2xl"
              style={{ background: '#F97316' }}
            />
            <div className="relative z-10">
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-orange-300 backdrop-blur-md">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3" />
                </svg>
              </div>
              <h3 className="text-2xl font-extrabold tracking-tight text-white">
                Digital Balance
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-blue-100/90">
                Manage your transportation balance in one place securely — no loose change needed when boarding.
              </p>
              <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-sm">
                <span className="text-xs font-semibold text-blue-200">Wallet Ready</span>
                <span className="font-mono text-sm font-extrabold text-orange-300">LKR 1,000.00</span>
              </div>
            </div>
          </div>

          {/* Bento 3 — Secure Token (5 cols) */}
          <div className="group relative overflow-hidden rounded-3xl border border-orange-200/80 bg-gradient-to-br from-[#FFF8F1] to-white p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-card md:col-span-5">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-solar">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight text-[#0F1D40]">
              Secure Token
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Every booking generates a unique QR code and 4-digit token verified by the conductor in a single scan.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-dashed border-orange-300 bg-white px-4 py-2 font-mono text-sm font-extrabold tracking-[0.25em] text-orange-600">
              UR4829
            </div>
          </div>

          {/* Bento 4 — Ride Management (7 cols) */}
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-8 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-card md:col-span-7">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-md">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-200">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-extrabold tracking-tight text-[#0F1D40]">
                  Ride Management
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                  View active passes, track upcoming buses in real time, and review your recent purchase history anytime.
                </p>
              </div>
              <div className="shrink-0 space-y-2 sm:w-52">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-[#0F1D40]">Morning Shuttle</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Active</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-slate-600">Evening Return</span>
                  <span className="font-mono text-[10px] font-bold text-blue-600">5:15 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Solar Metrics Strip */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-[#0F1D40] p-8 text-white shadow-card sm:mt-16 sm:p-10">
          <div className="grid grid-cols-2 gap-8 text-center md:grid-cols-4">
            {[
              { value: '2K+', label: 'Active Students', accent: false },
              { value: '15', label: 'Campus Routes', accent: true },
              { value: '24/7', label: 'Support', accent: false },
              { value: '99%', label: 'Satisfaction', accent: true },
            ].map((stat) => (
              <div key={stat.label}>
                <div
                  className={`font-mono text-3xl font-extrabold tracking-tight sm:text-4xl ${
                    stat.accent ? 'text-orange-400' : 'text-white'
                  }`}
                >
                  {stat.value}
                </div>
                <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200/80">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
