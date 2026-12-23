/**
 * HowItWorks Component
 * Transit route timeline with numbered station nodes and custom vector icons
 */

interface Step {
  number: string
  title: string
  description: string
  icon: JSX.Element
}

const steps: Step[] = [
  {
    number: '01',
    title: 'Login',
    description: 'Sign in securely using your SLIIT university student account.',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.9}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.118a7.5 7.5 0 0115 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.5-1.632z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Add Balance',
    description: 'Top up your UniRide digital wallet through university administration.',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.9}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Book Your Ride',
    description: 'Pick your route, select tickets, and reserve a campus bus seat.',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.9}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Show Your Token',
    description: 'Present your instant QR code or 4-digit token to the conductor.',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.9}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5zM13.5 15h2.25v2.25H13.5V15zm2.25 2.25H18V19.5h-2.25v-2.25zM18 15h2.25v2.25H18V15z" />
      </svg>
    ),
  },
]

export function HowItWorks({ onBookRide }: { onBookRide?: () => void }) {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-[#F6F8FC] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center sm:mb-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700">
            4 Simple Stops
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F1D40] sm:text-4xl lg:text-5xl">
            How UniRide Works
          </h2>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            From signing in to boarding the bus — a frictionless four-step transit flow.
          </p>
        </div>

        {/* Connected Transit Route Grid */}
        <div className="relative">
          {/* Desktop Transit Rail Line */}
          <div
            className="pointer-events-none absolute left-10 right-10 top-12 hidden h-1 rounded-full bg-gradient-to-r from-blue-600 via-blue-400 to-orange-500 opacity-25 lg:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const isOrangeAccent = index === 1 || index === 3
              return (
                <div
                  key={step.number}
                  className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-300 hover:shadow-card"
                >
                  <div>
                    <div className="mb-7 flex items-center justify-between">
                      <div
                        className={`grid h-12 w-12 place-items-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${
                          isOrangeAccent
                            ? 'bg-orange-50 text-orange-600 ring-1 ring-orange-200'
                            : 'bg-blue-50 text-blue-600 ring-1 ring-blue-200'
                        }`}
                      >
                        {step.icon}
                      </div>
                      <span className="font-mono text-sm font-extrabold tracking-wider text-slate-400 group-hover:text-orange-500">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold tracking-tight text-[#0F1D40]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>

                  {/* Bottom Route Indicator Bar */}
                  <div className="mt-7 flex items-center gap-2">
                    <span
                      className={`h-1.5 w-10 rounded-full transition-all duration-300 group-hover:w-16 ${
                        isOrangeAccent ? 'bg-orange-500' : 'bg-blue-600'
                      }`}
                    />
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center sm:mt-16">
          <p className="mb-5 text-sm font-medium text-slate-600">
            Ready to simplify your daily campus commute?
          </p>
          <button
            type="button"
            onClick={onBookRide}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-solar transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105"
          >
            Book Your First Ride
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}
