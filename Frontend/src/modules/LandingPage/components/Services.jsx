import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, Check } from 'lucide-react'
import PhoneMock from './PhoneMock'
import { Container, Icon, PrimaryButton, Reveal, SectionHeading, hexToRgba, useContent, useServiceColor } from './ui'

const useWide = () => {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024)
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 1024)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return wide
}

const Visual = ({ item, color }) => (
  <div className="relative flex items-center justify-center">
    <div aria-hidden className="absolute h-[420px] w-[420px] rounded-full blur-3xl transition-colors duration-700" style={{ background: hexToRgba(color, 0.28) }} />
    {item.imageUrl ? (
      <img src={item.imageUrl} alt={item.name} className="relative -my-14 max-h-[680px] w-auto object-contain" loading="lazy" />
    ) : (
      <PhoneMock service={item.key} color={color} scale={0.86} className="relative" />
    )}
  </div>
)

const Details = ({ item, color }) => (
  <div>
    <span className="mb-5 grid h-16 w-16 place-items-center rounded-2xl text-white" style={{ background: color, boxShadow: `0 18px 34px -12px ${hexToRgba(color, 0.65)}` }}>
      <Icon name={item.icon} size={30} />
    </span>
    <h3 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{item.name}</h3>
    <p className="mt-2 text-lg font-bold" style={{ color }}>{item.tagline}</p>
    <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{item.description}</p>
    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
      {item.features.map((f) => (
        <li key={f} className="flex items-start gap-3 text-[15px] font-semibold text-slate-700">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-white" style={{ background: color }}><Check size={12} strokeWidth={3} /></span>
          {f}
        </li>
      ))}
    </ul>
    <div className="mt-9">
      <PrimaryButton url="#download" style={{ background: color, boxShadow: `0 14px 28px -10px ${hexToRgba(color, 0.7)}` }}>
        {item.ctaLabel || `Get ${item.name}`}<ArrowRight size={18} />
      </PrimaryButton>
    </div>
  </div>
)

/**
 * The four services, told one after the other. On a wide screen the section pins to the window
 * and the story changes as you scroll; on a phone it becomes a simple tabbed card.
 */
export default function Services() {
  const { services } = useContent()
  const colorOf = useServiceColor()
  const wide = useWide()
  const items = services.items
  const [index, setIndex] = useState(0)
  const track = useRef(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (!wide || !items.length) return
    setIndex(Math.min(items.length - 1, Math.max(0, Math.floor(value * items.length * 0.999))))
  })

  if (!items.length) return null
  const current = items[Math.min(index, items.length - 1)]
  const color = colorOf(current.key)

  const Tabs = (
    <div className="flex flex-wrap justify-center gap-3">
      {items.map((item, i) => {
        const c = colorOf(item.key)
        const active = i === index
        return (
          <button key={`${item.key}-${i}`} type="button" onClick={() => setIndex(i)} aria-pressed={active} className="flex items-center gap-3 rounded-2xl border-2 px-5 py-3 text-left transition-all" style={active ? { background: c, borderColor: c, color: 'white', boxShadow: `0 14px 30px -10px ${hexToRgba(c, 0.6)}` } : { background: 'white', borderColor: '#e2e8f0', color: '#0f172a' }}>
            <span className="grid h-9 w-9 place-items-center rounded-xl" style={active ? { background: 'rgba(255,255,255,0.22)' } : { background: hexToRgba(c, 0.12), color: c }}><Icon name={item.icon} size={18} /></span>
            <span className="text-[15px] font-extrabold">{item.name}</span>
          </button>
        )
      })}
    </div>
  )

  if (!wide) {
    return (
      <section id="services" className="relative scroll-mt-20 bg-slate-50 py-20">
        <Container>
          <SectionHeading eyebrow="Our services" title={services.title} subtitle={services.subtitle} />
          <Reveal className="mb-8">{Tabs}</Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
            <AnimatePresence mode="wait">
              <motion.div key={current.key + index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="space-y-10">
                <Details item={current} color={color} />
                <Visual item={current} color={color} />
              </motion.div>
            </AnimatePresence>
          </div>
        </Container>
      </section>
    )
  }

  return (
    <section id="services" ref={track} className="relative scroll-mt-0 bg-slate-50" style={{ height: `${items.length * 72 + 28}vh` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden pt-20">
        <div aria-hidden className="absolute inset-0 transition-colors duration-700" style={{ background: `radial-gradient(60% 70% at 85% 50%, ${hexToRgba(color, 0.16)}, transparent), radial-gradient(50% 60% at 5% 90%, ${hexToRgba(color, 0.1)}, transparent)` }} />
        <Container className="relative">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">Our services</span>
              <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 xl:text-5xl">{services.title}</h2>
            </div>
            <ol className="flex gap-2" aria-label="Services">
              {items.map((item, i) => (
                <li key={`${item.key}-${i}`}>
                  <button type="button" onClick={() => {
                    const top = track.current.offsetTop + ((i + 0.5) / items.length) * (track.current.offsetHeight - window.innerHeight)
                    window.scrollTo({ top, behavior: 'smooth' })
                  }} className="flex items-center gap-2 rounded-full border-2 px-4 py-2 text-[13px] font-extrabold transition-all" style={i === index ? { background: colorOf(item.key), borderColor: colorOf(item.key), color: 'white' } : { background: 'white', borderColor: '#e2e8f0', color: '#475569' }}>
                    <Icon name={item.icon} size={15} /> {item.name.replace(/^Gogo\s+/i, '')}
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative grid items-center gap-16 rounded-[2.5rem] border border-white/70 bg-white/70 p-12 shadow-2xl shadow-slate-900/10 backdrop-blur-xl lg:grid-cols-[1.05fr_0.95fr]">
            <AnimatePresence mode="wait">
              <motion.div key={`d-${current.key}-${index}`} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }}>
                <Details item={current} color={color} />
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div key={`v-${current.key}-${index}`} initial={{ opacity: 0, x: 40, rotate: 3 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: 40, rotate: -3 }} transition={{ duration: 0.45 }}>
                <Visual item={current} color={color} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2" aria-hidden>
            {items.map((item, i) => <span key={`${item.key}-dot-${i}`} className="h-1.5 rounded-full transition-all duration-500" style={{ width: i === index ? 36 : 10, background: i === index ? colorOf(item.key) : '#cbd5e1' }} />)}
          </div>
        </Container>
      </div>
    </section>
  )
}
