import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import PhoneMock from './PhoneMock'
import { Container, Icon, PrimaryButton, Reveal, SectionHeading, hexToRgba, scrollToTarget, useContent, useServiceColor } from './ui'

/* The four services as tabs; the details and a phone screen change with the tab. */
export default function Services() {
  const { services } = useContent()
  const colorOf = useServiceColor()
  const items = services.items
  const [index, setIndex] = useState(0)
  const paused = useRef(false)

  useEffect(() => {
    if (items.length < 2) return undefined
    const timer = setInterval(() => {
      if (!paused.current) setIndex((i) => (i + 1) % items.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [items.length])

  if (!items.length) return null
  const current = items[Math.min(index, items.length - 1)]
  const color = colorOf(current.key)

  return (
    <section id="services" className="relative scroll-mt-20 bg-slate-50 py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="Our services" title={services.title} subtitle={services.subtitle} />

        <Reveal className="mb-10 flex flex-wrap justify-center gap-3">
          {items.map((item, i) => {
            const c = colorOf(item.key)
            const active = i === index
            return (
              <button
                key={`${item.key}-${i}`}
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={active}
                className="flex items-center gap-3 rounded-2xl border-2 px-5 py-3 text-left transition-all"
                style={active ? { background: c, borderColor: c, color: 'white', boxShadow: `0 14px 30px -10px ${hexToRgba(c, 0.6)}` } : { background: 'white', borderColor: '#e2e8f0', color: '#0f172a' }}
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl" style={active ? { background: 'rgba(255,255,255,0.22)' } : { background: hexToRgba(c, 0.12), color: c }}>
                  <Icon name={item.icon} size={18} />
                </span>
                <span className="text-[15px] font-extrabold">{item.name}</span>
              </button>
            )
          })}
        </Reveal>

        <div onMouseEnter={() => { paused.current = true }} onMouseLeave={() => { paused.current = false }} className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-10 lg:p-14">
          <div aria-hidden className="absolute -right-20 -top-20 h-80 w-80 rounded-full blur-3xl transition-colors duration-700" style={{ background: hexToRgba(color, 0.14) }} />
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key + index}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45 }}
              className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <div>
                <span className="mb-5 grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg" style={{ background: color, boxShadow: `0 16px 30px -10px ${hexToRgba(color, 0.6)}` }}>
                  <Icon name={current.icon} size={30} />
                </span>
                <h3 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{current.name}</h3>
                <p className="mt-2 text-lg font-bold" style={{ color }}>{current.tagline}</p>
                <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{current.description}</p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {current.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-[15px] font-semibold text-slate-700">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white" style={{ background: color }}><Check size={12} strokeWidth={3} /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-9">
                  <PrimaryButton url="#download" style={{ background: color, boxShadow: `0 14px 28px -10px ${hexToRgba(color, 0.7)}` }}>
                    {current.ctaLabel || `Get ${current.name}`}<ArrowRight size={18} />
                  </PrimaryButton>
                </div>
              </div>
              <div className="relative flex justify-center">
                {current.imageUrl ? (
                  <img src={current.imageUrl} alt={current.name} className="max-h-[520px] w-auto rounded-[2rem] object-contain" loading="lazy" />
                ) : (
                  <PhoneMock service={current.key} color={color} />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex justify-center gap-2" aria-hidden>
          {items.map((item, i) => (
            <span key={`${item.key}-dot-${i}`} className="h-1.5 rounded-full transition-all" style={{ width: i === index ? 28 : 8, background: i === index ? colorOf(item.key) : '#cbd5e1' }} />
          ))}
        </div>
      </Container>
    </section>
  )
}
