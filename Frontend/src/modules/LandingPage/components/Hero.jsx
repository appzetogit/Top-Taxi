import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import PhoneMock from './PhoneMock'
import { GhostButton, Icon, PrimaryButton, hexToRgba, useContent, useServiceColor } from './ui'

const ORBIT = [
  { key: 'food', icon: 'Utensils', pos: 'left-[2%] top-[14%]', delay: 0 },
  { key: 'taxi', icon: 'Car', pos: 'right-[0%] top-[22%]', delay: 0.6 },
  { key: 'quick', icon: 'Zap', pos: 'left-[6%] bottom-[18%]', delay: 1.2 },
  { key: 'shop', icon: 'ShoppingCart', pos: 'right-[4%] bottom-[12%]', delay: 1.8 },
]

export default function Hero() {
  const { hero, services } = useContent()
  const colorOf = useServiceColor()
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 600], [0, -70])
  const drift = useTransform(scrollY, [0, 600], [0, 90])
  const nameOf = Object.fromEntries(services.items.map((s) => [s.key, s.name]))

  return (
    <section id="top" className="relative overflow-hidden pb-16 pt-6 sm:pb-24 sm:pt-10 lg:pb-28">
      {/* colour wash from the four logo colours */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div style={{ y: drift, background: hexToRgba(colorOf('food'), 0.22) }} className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[110px]" />
        <motion.div style={{ y: drift, background: hexToRgba(colorOf('taxi'), 0.16) }} className="absolute -right-24 top-10 h-[380px] w-[380px] rounded-full blur-[110px]" />
        <motion.div style={{ y: drift, background: hexToRgba(colorOf('quick'), 0.2) }} className="absolute bottom-0 left-1/3 h-[340px] w-[340px] rounded-full blur-[110px]" />
        <motion.div style={{ y: drift, background: hexToRgba(colorOf('shop'), 0.16) }} className="absolute -bottom-16 right-10 h-[320px] w-[320px] rounded-full blur-[110px]" />
        <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 80%)' }} />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
        <div>
          {hero.eyebrow && (
            <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-[12px] font-bold uppercase tracking-[0.16em] text-slate-600 shadow-sm backdrop-blur">
              <span className="flex gap-1">{['food', 'taxi', 'quick', 'shop'].map((k) => <i key={k} className="h-2 w-2 rounded-full" style={{ background: colorOf(k) }} />)}</span>
              {hero.eyebrow}
            </motion.span>
          )}
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="text-[2.6rem] font-black leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-[4.4rem]">
            {hero.title}{' '}
            <span className="landing-gradient-text">{hero.highlight}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }} className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            {hero.subtitle}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="mt-9 flex flex-wrap gap-4">
            {hero.primaryCtaLabel && <PrimaryButton url={hero.primaryCtaUrl}>{hero.primaryCtaLabel}<ArrowRight size={18} /></PrimaryButton>}
            {hero.secondaryCtaLabel && <GhostButton url={hero.secondaryCtaUrl}>{hero.secondaryCtaLabel}</GhostButton>}
          </motion.div>
          {hero.trust.length > 0 && (
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
              {hero.trust.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[14px] font-semibold text-slate-600"><BadgeCheck size={18} className="text-emerald-600" />{item}</li>
              ))}
            </motion.ul>
          )}
        </div>

        <motion.div style={{ y: lift }} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2 }} className="relative mx-auto w-full max-w-[460px]">
          {hero.imageUrl ? (
            <img src={hero.imageUrl} alt="" className="mx-auto max-h-[560px] w-auto rounded-[2rem] object-contain" />
          ) : (
            <div className="relative py-6">
              <div aria-hidden className="absolute inset-x-8 top-10 bottom-4 rounded-[3rem] opacity-70 blur-2xl" style={{ background: `conic-gradient(from 90deg, ${colorOf('food')}, ${colorOf('taxi')}, ${colorOf('quick')}, ${colorOf('shop')}, ${colorOf('food')})`, opacity: 0.35 }} />
              <PhoneMock service="food" color={colorOf('food')} className="relative z-10" />
              {ORBIT.map((o) => (
                <motion.div key={o.key} className={`absolute z-20 ${o.pos}`} animate={{ y: [0, -14, 0] }} transition={{ duration: 4, repeat: Infinity, delay: o.delay, ease: 'easeInOut' }}>
                  <div className="flex items-center gap-2 rounded-2xl bg-white py-2 pl-2 pr-4 shadow-xl shadow-slate-900/10">
                    <span className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{ background: colorOf(o.key) }}><Icon name={o.icon} size={20} /></span>
                    <span className="text-[13px] font-extrabold text-slate-900">{nameOf[o.key]?.replace(/^Gogo\s+/i, '') || o.key}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}

/** A slow ticker of everything Gogo does, between the hero and the services. */
export const Ticker = () => {
  const { services } = useContent()
  const colorOf = useServiceColor()
  const words = services.items.flatMap((s) => s.features.slice(0, 3).map((f) => ({ text: f, key: s.key })))
  if (!words.length) return null
  const row = [...words, ...words]
  return (
    <div className="relative overflow-hidden border-y border-slate-200/70 bg-white py-4" aria-hidden>
      <div className="landing-marquee flex w-max gap-10 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={`${w.text}-${i}`} className="flex items-center gap-10 text-[15px] font-bold text-slate-500">
            {w.text}
            <i className="h-2 w-2 rounded-full" style={{ background: colorOf(w.key) }} />
          </span>
        ))}
      </div>
    </div>
  )
}
