import { storeConfig } from '../../config/storeConfig'
import { buildWhatsappUrl, formatPhone, getWhatsappNumber } from '../../utils/whatsapp'
import { Logo } from '../Header/Logo'

const NAV = [
  { href: '#gamepasses', label: 'Gamepasses' },
  { href: '#items', label: 'Items' },
  { href: '#contact', label: 'Kontak' },
]

export function Footer() {
  const number = getWhatsappNumber()
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:justify-between lg:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-muted">{storeConfig.description}</p>
        </div>
        <div className="flex flex-wrap gap-x-12 gap-y-6 text-sm">
          <nav aria-label="Navigasi footer">
            <ul className="flex flex-col gap-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-muted transition-colors hover:text-lime">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="flex flex-col gap-2">
            <li className="text-muted">
              WhatsApp:{' '}
              {number ? (
                <a href={buildWhatsappUrl(number)} target="_blank" rel="noopener noreferrer" className="text-ink hover:text-lime">
                  {formatPhone(number)}
                </a>
              ) : (
                <span className="text-ink">belum diatur</span>
              )}
            </li>
            {storeConfig.socials.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-lime">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted sm:px-6 lg:px-8">
          © {storeConfig.copyrightYear} {storeConfig.storeName}. All Rights Reserved. Tidak berafiliasi dengan Roblox Corporation.
        </p>
      </div>
    </footer>
  )
}
