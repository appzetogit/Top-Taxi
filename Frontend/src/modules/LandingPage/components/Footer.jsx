import { Facebook, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react'
import { Container, StoreButtons, linkProps, scrollToTarget, useContent } from './ui'

const SOCIAL = { facebook: Facebook, instagram: Instagram, twitter: Twitter, youtube: Youtube, linkedin: Linkedin }

export default function Footer() {
  const { brand, footer, apps, contact } = useContent()
  // One pair of store buttons in the footer: the first customer app that has a link.
  const featured = apps.items.find((a) => a.group === 'customer' && (a.androidUrl || a.iosUrl)) || null
  const socials = Object.entries(footer.socials || {}).filter(([, url]) => url)
  const year = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-slate-950 pt-16 text-slate-300">
      <div aria-hidden className="absolute inset-x-0 top-0 flex h-1">
        {['food', 'taxi', 'quick', 'shop'].map((k) => <span key={k} className="flex-1" style={{ background: `var(--c-${k})` }} />)}
      </div>
      <Container>
        <div className="grid gap-12 pb-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="mb-5 inline-flex rounded-2xl bg-white px-4 py-2.5">
              {brand.logoUrl ? <img src={brand.logoUrl} alt={brand.name} className="-my-2 h-16 w-auto object-contain" /> : <span className="text-2xl font-black text-slate-900">{brand.name}</span>}
            </div>
            {brand.tagline && <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.2em] text-slate-400">{brand.tagline}</p>}
            <p className="max-w-sm text-[15px] leading-relaxed text-slate-400">{footer.about}</p>
            {featured && <div className="mt-7"><p className="mb-3 text-[13px] font-bold text-white">Get {featured.name}</p><StoreButtons androidUrl={featured.androidUrl} iosUrl={featured.iosUrl} dark /></div>}
            {socials.length > 0 && (
              <div className="mt-7 flex gap-3">
                {socials.map(([key, url]) => {
                  const SocialIcon = SOCIAL[key]
                  return SocialIcon ? <a key={key} {...linkProps(url)} aria-label={key} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-white hover:text-slate-900"><SocialIcon size={18} /></a> : null
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footer.columns.map((col) => (
              <div key={col.title}>
                <h4 className="mb-5 text-[13px] font-extrabold uppercase tracking-[0.18em] text-white">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={`${link.label}-${link.url}`}>
                      <a {...linkProps(link.url)} onClick={(e) => scrollToTarget(e, link.url)} className="text-[15px] text-slate-400 transition-colors hover:text-white">{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-[13px] text-slate-500 sm:flex-row">
          <p>{footer.copyright || `© ${year} ${brand.name}. All rights reserved.`}</p>
          {contact.email && <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>}
        </div>
      </Container>
    </footer>
  )
}
