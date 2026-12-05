import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Mail, MapPin, MessageCircle, Phone, Quote, Star } from 'lucide-react'
import { Container, Counter, Icon, PrimaryButton, Reveal, SectionHeading, StoreButtons, hexToRgba, linkProps, scrollToTarget, useContent, useServiceColor } from './ui'

const CYCLE = ['food', 'taxi', 'quick', 'shop']

/* ---------------------------------------------------------------- stats */
export const Stats = () => {
  const { stats, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.stats || !stats.items.length) return null
  return (
    <section className="relative overflow-hidden bg-slate-950 py-16 sm:py-20">
      <div aria-hidden className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(40% 80% at 15% 0%, ${hexToRgba(colorOf('food'), 0.35)}, transparent), radial-gradient(40% 80% at 85% 100%, ${hexToRgba(colorOf('taxi'), 0.3)}, transparent), radial-gradient(30% 60% at 50% 50%, ${hexToRgba(colorOf('quick'), 0.14)}, transparent)` }} />
      <Container className="relative">
        {stats.title && <Reveal className="mb-12 text-center"><h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{stats.title}</h2></Reveal>}
        <div className={`grid gap-8 ${stats.items.length >= 4 ? 'grid-cols-2 lg:grid-cols-4' : stats.items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {stats.items.map((item, i) => (
            <Reveal key={`${item.label}-${i}`} delay={i * 0.1} className="text-center">
              <p className="text-5xl font-black tracking-tight text-white sm:text-6xl" style={{ textShadow: `0 0 40px ${hexToRgba(colorOf(CYCLE[i % 4]), 0.6)}` }}>
                <Counter value={item.value} suffix={item.suffix} />
              </p>
              <p className="mt-2 text-[15px] font-semibold text-slate-300">{item.label}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- how it works */
export const HowItWorks = () => {
  const { howItWorks, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.howItWorks || !howItWorks.steps.length) return null
  return (
    <section id="how" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="How it works" title={howItWorks.title} subtitle={howItWorks.subtitle} />
        <div className="relative grid gap-8 md:grid-cols-3">
          <div aria-hidden className="absolute left-[16%] right-[16%] top-10 hidden h-0.5 md:block" style={{ background: 'repeating-linear-gradient(90deg, #cbd5e1 0 8px, transparent 8px 16px)' }} />
          {howItWorks.steps.map((step, i) => {
            const color = colorOf(CYCLE[i % 4])
            return (
              <Reveal key={`${step.title}-${i}`} delay={i * 0.15} className="relative text-center">
                <div className="relative mx-auto mb-6 grid h-20 w-20 place-items-center rounded-3xl text-white shadow-xl" style={{ background: color, boxShadow: `0 18px 34px -12px ${hexToRgba(color, 0.7)}` }}>
                  <Icon name={step.icon} size={32} />
                  <span className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full border-4 border-white bg-slate-900 text-[13px] font-black text-white">{i + 1}</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-[15px] leading-relaxed text-slate-600">{step.text}</p>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- features */
export const Features = () => {
  const { features, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.features || !features.items.length) return null
  return (
    <section className="bg-slate-50 py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="Why Gogo" title={features.title} subtitle={features.subtitle} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.items.map((item, i) => {
            const color = colorOf(CYCLE[i % 4])
            return (
              <Reveal key={`${item.title}-${i}`} delay={(i % 3) * 0.1}>
                <div className="group h-full rounded-3xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-slate-900/10">
                  <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3" style={{ background: hexToRgba(color, 0.12), color }}>
                    <Icon name={item.icon} size={26} />
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{item.text}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- apps / downloads */
export const Apps = () => {
  const { apps, sections } = useContent()
  const colorOf = useServiceColor()
  const [group, setGroup] = useState('customer')
  if (!sections.apps || !apps.items.length) return null
  const groups = [['customer', 'For customers'], ['partner', 'For partners']].filter(([g]) => apps.items.some((a) => a.group === g))
  const shown = apps.items.filter((a) => a.group === (groups.some(([g]) => g === group) ? group : groups[0]?.[0]))
  return (
    <section id="download" className="relative scroll-mt-20 overflow-hidden bg-white py-20 sm:py-28">
      <div aria-hidden className="absolute inset-x-0 top-0 h-64" style={{ background: `linear-gradient(180deg, ${hexToRgba(colorOf('food'), 0.07)}, transparent)` }} />
      <Container className="relative">
        <SectionHeading eyebrow="Download" title={apps.title} subtitle={apps.subtitle} />
        {groups.length > 1 && (
          <Reveal className="mb-10 flex justify-center">
            <div className="inline-flex rounded-full bg-slate-100 p-1.5">
              {groups.map(([g, label]) => (
                <button key={g} type="button" onClick={() => setGroup(g)} className={`rounded-full px-6 py-2.5 text-[14px] font-bold transition-all ${group === g ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900'}`}>
                  {label}
                </button>
              ))}
            </div>
          </Reveal>
        )}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {shown.map((app, i) => {
            const color = colorOf(app.key)
            return (
              <Reveal key={`${app.name}-${i}`} delay={(i % 4) * 0.1}>
                <div className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-slate-900/10" style={{ borderTop: `4px solid ${color}` }}>
                  <div className="mb-5 flex items-center gap-4">
                    {app.iconUrl ? (
                      <img src={app.iconUrl} alt="" className="h-16 w-16 rounded-2xl object-cover shadow-md" loading="lazy" />
                    ) : (
                      <span className="grid h-16 w-16 place-items-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${color}, ${hexToRgba(color, 0.7)})` }}>
                        <Icon name={{ food: 'Utensils', quick: 'Zap', taxi: 'Car', shop: 'ShoppingCart' }[app.key] || 'Smartphone'} size={28} />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-lg font-extrabold leading-tight text-slate-900">{app.name}</h3>
                      <p className="text-[12px] font-bold uppercase tracking-wider text-slate-400">{app.group === 'partner' ? 'Partner app' : 'Customer app'}</p>
                    </div>
                  </div>
                  <p className="mb-6 flex-1 text-[15px] leading-relaxed text-slate-600">{app.description}</p>
                  <div className="flex flex-col gap-2.5">
                    <StoreButtons androidUrl={app.androidUrl} iosUrl={app.iosUrl} />
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- showcase (only when the admin adds screens) */
export const Showcase = () => {
  const { showcase, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.showcase || !showcase.items.length) return null
  return (
    <section className="bg-slate-50 py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="Inside the app" title={showcase.title} subtitle={showcase.subtitle} />
        <div className="no-scrollbar -mx-5 flex snap-x gap-6 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8">
          {showcase.items.map((item, i) => (
            <Reveal key={`${item.title}-${i}`} delay={(i % 4) * 0.08} className="shrink-0 snap-center">
              <figure className="w-[240px] sm:w-[270px]">
                <div className="overflow-hidden rounded-[2rem] border-[8px] border-slate-900 bg-slate-900 shadow-2xl shadow-slate-900/20">
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="aspect-[9/19] w-full object-cover" loading="lazy" /> : <div className="aspect-[9/19] bg-slate-200" />}
                </div>
                <figcaption className="mt-4 text-center">
                  <p className="text-[15px] font-extrabold text-slate-900">{item.title}</p>
                  {item.text && <p className="mt-1 text-[13px] text-slate-500">{item.text}</p>}
                  <span className="mx-auto mt-2 block h-1 w-8 rounded-full" style={{ background: colorOf(item.key) }} />
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- testimonials (only when the admin adds real ones) */
export const Testimonials = () => {
  const { testimonials, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.testimonials || !testimonials.items.length) return null
  return (
    <section className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="Love from our users" title={testimonials.title} subtitle={testimonials.subtitle} />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.items.map((t, i) => (
            <Reveal key={`${t.name}-${i}`} delay={(i % 3) * 0.1}>
              <figure className="relative h-full rounded-3xl border border-slate-200 bg-slate-50 p-8">
                <Quote size={34} className="absolute right-6 top-6 opacity-15" style={{ color: colorOf(CYCLE[i % 4]) }} />
                <div className="mb-4 flex gap-0.5">{Array.from({ length: Math.round(Math.min(5, Math.max(1, t.rating || 5))) }).map((_, s) => <Star key={s} size={16} className="text-amber-400" fill="currentColor" />)}</div>
                <blockquote className="text-[16px] leading-relaxed text-slate-700">{t.text}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {t.avatarUrl ? <img src={t.avatarUrl} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" /> : <span className="grid h-11 w-11 place-items-center rounded-full text-[15px] font-black text-white" style={{ background: colorOf(CYCLE[i % 4]) }}>{(t.name || '?').slice(0, 1).toUpperCase()}</span>}
                  <span><span className="block text-[15px] font-extrabold text-slate-900">{t.name}</span><span className="block text-[13px] text-slate-500">{t.role}</span></span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- partners */
export const Partners = () => {
  const { partners, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.partners || !partners.items.length) return null
  return (
    <section id="partners" className="relative scroll-mt-20 overflow-hidden bg-slate-950 py-20 sm:py-28">
      <div aria-hidden className="absolute inset-0 opacity-70" style={{ background: `radial-gradient(50% 60% at 0% 0%, ${hexToRgba(colorOf('taxi'), 0.28)}, transparent), radial-gradient(50% 60% at 100% 100%, ${hexToRgba(colorOf('shop'), 0.26)}, transparent)` }} />
      <Container className="relative">
        <SectionHeading light eyebrow="Partner with us" title={partners.title} subtitle={partners.subtitle} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {partners.items.map((item, i) => {
            const color = colorOf(item.key)
            return (
              <Reveal key={`${item.title}-${i}`} delay={(i % 4) * 0.1}>
                <div className="group flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.1]">
                  <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg" style={{ background: color }}><Icon name={item.icon} size={26} /></span>
                  <h3 className="text-xl font-extrabold text-white">{item.title}</h3>
                  <p className="mb-6 mt-2 flex-1 text-[15px] leading-relaxed text-slate-300">{item.text}</p>
                  {item.ctaLabel && (
                    <a {...linkProps(item.ctaUrl)} onClick={(e) => scrollToTarget(e, item.ctaUrl)} className="inline-flex items-center gap-2 text-[15px] font-bold text-white">
                      {item.ctaLabel}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </a>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- faq */
export const Faq = () => {
  const { faq, sections } = useContent()
  const colorOf = useServiceColor()
  const [open, setOpen] = useState(0)
  if (!sections.faq || !faq.items.length) return null
  return (
    <section id="faq" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <Container className="max-w-4xl">
        <SectionHeading eyebrow="FAQ" title={faq.title} subtitle={faq.subtitle} />
        <div className="space-y-3">
          {faq.items.map((item, i) => {
            const isOpen = open === i
            const color = colorOf(CYCLE[i % 4])
            return (
              <Reveal key={`${item.q}-${i}`} delay={Math.min(i, 5) * 0.05}>
                <div className="overflow-hidden rounded-2xl border bg-white transition-shadow" style={{ borderColor: isOpen ? color : '#e2e8f0', boxShadow: isOpen ? `0 14px 30px -14px ${hexToRgba(color, 0.5)}` : 'none' }}>
                  <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                    <span className="text-[16px] font-extrabold text-slate-900 sm:text-[17px]">{item.q}</span>
                    <ChevronDown size={20} className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} style={{ color: isOpen ? color : '#94a3b8' }} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                        <p className="px-6 pb-6 text-[15px] leading-relaxed text-slate-600 sm:text-base">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

/* ---------------------------------------------------------------- contact */
export const Contact = () => {
  const { contact, sections } = useContent()
  const colorOf = useServiceColor()
  if (!sections.contact) return null
  const rows = [
    { icon: Mail, label: 'Email us', value: contact.email, href: contact.email && `mailto:${contact.email}`, key: 'food' },
    { icon: Phone, label: 'Call us', value: contact.phone, href: contact.phone && `tel:${contact.phone.replace(/\s/g, '')}`, key: 'taxi' },
    { icon: MessageCircle, label: 'WhatsApp', value: contact.whatsapp, href: contact.whatsapp && `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, key: 'shop' },
    { icon: MapPin, label: 'Visit us', value: contact.address, href: contact.address && `https://www.google.com/maps/search/${encodeURIComponent(contact.address)}`, key: 'quick' },
  ].filter((r) => r.value)
  return (
    <section id="contact" className="scroll-mt-20 bg-slate-50 py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="Contact" title={contact.title} subtitle={contact.subtitle} />
        {rows.length > 0 && (
          <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2">
            {rows.map((row, i) => {
              const color = colorOf(row.key)
              const Inner = (
                <div className="flex h-full items-start gap-5 rounded-3xl border border-slate-200 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white" style={{ background: color }}><row.icon size={24} /></span>
                  <span className="min-w-0"><span className="block text-[12px] font-bold uppercase tracking-wider text-slate-400">{row.label}</span><span className="mt-1 block break-words text-[17px] font-extrabold text-slate-900">{row.value}</span></span>
                </div>
              )
              return <Reveal key={row.label} delay={i * 0.08}>{row.href ? <a {...linkProps(row.href)} className="block h-full">{Inner}</a> : Inner}</Reveal>
            })}
          </div>
        )}
        {contact.hours && <Reveal className="mt-8 text-center text-[15px] font-semibold text-slate-500">{contact.hours}</Reveal>}
        <Reveal className="mt-10 flex justify-center"><PrimaryButton url="#download">Get the app<ArrowRight size={18} /></PrimaryButton></Reveal>
      </Container>
    </section>
  )
}
