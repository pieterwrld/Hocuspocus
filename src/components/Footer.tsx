import Link from 'next/link';

const shopLinks = [
  { label: 'Nieuw Binnen', href: '/collectie?cat=nieuw' },
  { label: 'Best Verkocht', href: '/collectie?cat=best-verkocht' },
  { label: 'Winterjassen', href: '/collectie?cat=winterjassen' },
  { label: 'Schoenen', href: '/collectie?cat=schoenen-heren' },
  { label: 'Sale', href: '/collectie?cat=sale' },
];

const infoLinks = [
  { label: 'Over Ons', href: '#' },
  { label: 'Verzending', href: '#' },
  { label: 'Retourneren', href: '#' },
  { label: 'Privacybeleid', href: '#' },
  { label: 'Algemene Voorwaarden', href: '#' },
];

const serviceLinks = [
  { label: 'Contact', href: '#' },
  { label: 'WhatsApp', href: '#' },
  { label: 'Veelgestelde Vragen', href: '#' },
  { label: 'Maattabellen', href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-hf-dark text-white">
      {/* Newsletter */}
      <div className="border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-12 md:py-16">
          <div className="max-w-xl mx-auto text-center">
            <h3 className="font-heading text-2xl md:text-3xl font-bold tracking-wider uppercase mb-3">
              Word lid & ontvang 10% korting
            </h3>
            <p className="text-sm text-white/50 mb-6">
              Schrijf je in voor onze nieuwsbrief en ontvang exclusieve deals en nieuwe drops als eerste.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Je e-mailadres"
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-colors"
              />
              <button className="bg-white text-hf-dark px-6 py-3 rounded-full font-heading text-sm font-bold tracking-wider hover:bg-hf-accent hover:text-white transition-colors shrink-0">
                AANMELDEN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {/* Shop */}
          <div>
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase mb-4 text-white/80">
              Shop
            </h4>
            <ul className="space-y-2.5">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase mb-4 text-white/80">
              Informatie
            </h4>
            <ul className="space-y-2.5">
              {infoLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Klantenservice */}
          <div>
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase mb-4 text-white/80">
              Klantenservice
            </h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/40 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Payment */}
          <div>
            <h4 className="font-heading text-sm font-bold tracking-wider uppercase mb-4 text-white/80">
              Volg Ons
            </h4>
            <div className="flex gap-3 mb-6">
              {['Instagram', 'TikTok'].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {s[0]}
                </a>
              ))}
            </div>

            <h4 className="font-heading text-sm font-bold tracking-wider uppercase mb-3 text-white/80">
              Betaalmethodes
            </h4>
            <div className="flex flex-wrap gap-2">
              {['iDEAL', 'Visa', 'MC', 'PayPal'].map((m) => (
                <span
                  key={m}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-bold text-white/50 tracking-wider"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/5">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} HOODFASH. Alle rechten voorbehouden.
          </p>
          <div className="flex items-center gap-1">
            <span className="text-xs text-white/20">Powered by</span>
            <span className="font-heading text-xs font-bold text-white/40 tracking-wider">HOODFASH</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
