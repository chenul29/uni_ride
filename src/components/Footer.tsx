/**
 * Footer Component
 * Deep Midnight Navy footer with Solar Blue & Orange accents
 */

interface FooterLink {
  label: string
  href?: string
  onClick?: () => void
}

interface FooterSection {
  title: string
  links: FooterLink[]
}

const footerSections: FooterSection[] = [
  {
    title: 'Navigation',
    links: [
      { label: 'Home', onClick: () => scrollToSection('home') },
      { label: 'How It Works', onClick: () => scrollToSection('how-it-works') },
      { label: 'Features', onClick: () => scrollToSection('features') },
      { label: 'Feedback', onClick: () => scrollToSection('feedback') },
    ],
  },
  {
    title: 'Portals',
    links: [
      { label: 'Student Login', href: '/student/login' },
      { label: 'Live Bus Tracking', href: '/tracking' },
      { label: 'Conductor Desk', href: '/conductor' },
      { label: 'Admin Portal', href: '/admin' },
    ],
  },
  {
    title: 'University',
    links: [
      { label: 'SLIIT Kandy', href: '#' },
      { label: 'Student Affairs', href: '#' },
      { label: 'Campus Transport', href: '#' },
    ],
  },
]

function scrollToSection(id: string) {
  const element = document.getElementById(id)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  }
}

function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.href) {
    return (
      <a
        href={link.href}
        className="text-sm text-slate-400 transition-colors duration-200 hover:text-orange-400"
      >
        {link.label}
      </a>
    )
  }

  return (
    <button
      onClick={link.onClick}
      className="text-sm text-slate-400 transition-colors duration-200 hover:text-orange-400"
    >
      {link.label}
    </button>
  )
}

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[#091229] text-white">
      {/* Solar Blue-to-Orange Top Hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-blue-400 to-orange-500" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-10 grid grid-cols-1 gap-10 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-orange-500 font-extrabold text-white shadow-cobalt">
                U
              </div>
              <div>
                <h3 className="text-xl font-extrabold tracking-tight">
                  Uni<span className="text-orange-400">Ride</span>
                </h3>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300">
                  SLIIT Kandy Campus
                </p>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Modern digital campus shuttle booking, student wallet management, and live tracking built for university life.
            </p>
          </div>

          {/* Link Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-200">
                {section.title}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <FooterLinkItem link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col gap-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© {currentYear} UniRide — SLIIT Kandy</span>
            <span className="text-white/20">•</span>
            <span>Developed as a university project.</span>
          </div>
          <p>All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
