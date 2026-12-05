import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, Menu, Phone, X } from 'lucide-react'
import { PrimaryButton, linkProps, scrollToTarget, useContent } from './ui'

export const TopBar = () => {
  const { topBar, sections } = useContent()
  const [closed, setClosed] = useState(false)
  if (!sections.topBar || closed || !topBar.text) return null
  return (
    <div className="relative z-50 bg-slate-950 text-[13px] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 sm:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="hidden gap-1 sm:flex">
            {['food', 'taxi', 'quick', 'shop'].map((k) => <i key={k} className="h-1.5 w-1.5 rounded-full" style={{ background: `var(--c-${k})` }} />)}
          </span>
          <p className="truncate font-medium text-white/90">
            {topBar.text}{' '}
            {topBar.linkLabel && (
              <a {...linkProps(topBar.linkUrl)} onClick={(e) => scrollToTarget(e, topBar.linkUrl)} className="font-bold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                {topBar.linkLabel}
              </a>
            )}
          </p>
        </div>
        <div className="hidden items-center gap-5 text-white/80 md:flex">
          {topBar.phone && <a href={`tel:${topBar.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:text-white"><Phone size={13} />{topBar.phone}</a>}
          {topBar.email && <a href={`mailto:${topBar.email}`} className="flex items-center gap-1.5 hover:text-white"><Mail size={13} />{topBar.email}</a>}
        </div>
        <button type="button" onClick={() => setClosed(true)} aria-label="Close announcement" className="shrink-0 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"><X size={14} /></button>
      </div>
    </div>
  )
}

export const Navbar = () => {
  const { brand, nav } = useContent()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      if (window.scrollY < 240) setActive('')
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the link of the section being read.
  useEffect(() => {
    const ids = nav.links.map((l) => String(l.url || '')).filter((u) => u.startsWith('#') && u.length > 1).map((u) => u.slice(1))
    const nodes = ids.map((id) => document.getElementById(id)).filter(Boolean)
    if (!nodes.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(`#${entry.target.id}`)),
      { rootMargin: '-40% 0px -55% 0px' },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [nav.links])

  const go = (event, url) => {
    scrollToTarget(event, url)
    setOpen(false)
  }

  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'border-b border-slate-200/70 bg-white/85 shadow-sm backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-all sm:px-8 ${scrolled ? 'py-2.5' : 'py-4'}`}>
        <a href="/" onClick={(e) => { if (window.location.pathname === '/') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }} className="flex items-center gap-2.5" aria-label={`${brand.name} home`}>
          {brand.logoUrl ? (
            <img src={brand.logoUrl} alt={brand.name} className={`-my-3 w-auto object-contain transition-all ${scrolled ? 'h-14' : 'h-[4.5rem]'}`} />
          ) : (
            <span className="text-2xl font-black tracking-tight text-slate-900">{brand.name}</span>
          )}
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.links.map((link) => (
            <a
              key={`${link.label}-${link.url}`}
              {...linkProps(link.url)}
              onClick={(e) => go(e, link.url)}
              className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${active === link.url ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900'}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {nav.ctaLabel && <PrimaryButton url={nav.ctaUrl} className="hidden !px-6 !py-2.5 !text-[14px] sm:inline-flex">{nav.ctaLabel}</PrimaryButton>}
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} className="grid h-11 w-11 place-items-center rounded-full bg-slate-900/5 text-slate-900 lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="border-t border-slate-100 bg-white px-5 pb-6 pt-3 shadow-xl lg:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.links.map((link) => (
                <a key={`${link.label}-${link.url}`} {...linkProps(link.url)} onClick={(e) => go(e, link.url)} className="rounded-xl px-3 py-3.5 text-[16px] font-bold text-slate-800 hover:bg-slate-50">
                  {link.label}
                </a>
              ))}
            </nav>
            {nav.ctaLabel && <PrimaryButton url={nav.ctaUrl} className="mt-3 w-full" onClick={() => setOpen(false)}>{nav.ctaLabel}</PrimaryButton>}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
