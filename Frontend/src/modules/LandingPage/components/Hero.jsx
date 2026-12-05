import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import PhoneMock from './PhoneMock'
import { GhostButton, Icon, PrimaryButton, StoreButtons, hexToRgba, useContent, useServiceColor } from './ui'

const CYCLE = ['food', 'taxi', 'quick', 'shop']
const CARD_SPOTS = [
  'left-[-2%] top-[6%] sm:left-[-9%]',
  'right-[-2%] top-[2%] sm:right-[-7%]',
  'left-[-2%] bottom-[14%] sm:left-[-11%]',
  'right-[0%] bottom-[4%] sm:right-[-6%]',
]

/** The heading's last word changes every couple of seconds, in each service colour in turn. */
const RotatingWord = ({ words }) => {
  const colorOf = useServiceColor()
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (words.length < 2) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % words.length), 2400)
    return () => clearInterval(timer)
  }, [words.length])
  if (!words.length) return null
  const color = colorOf(CYCLE[index % 4])
  return (
    <span className="relative inline-block min-w-[2ch] align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ y: '70%', opacity: 0, filter: 'blur(6px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-70%', opacity: 0, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
          style={{ color }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
      <span aria-hidden className="absolute -bottom-1 left-0 h-[5px] w-full rounded-full opacity-30" style={{ background: color }} />
    </span>
  )
}

const HeroVisual = () => {
  const { hero } = useContent()
  const colorOf = useServiceColor()
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 18 })
  const { scrollY } = useScroll()
  const lift = useTransform(scrollY, [0, 700], [0, -60])

  const onMove = (event) => {
    const box = ref.current?.getBoundingClientRect()
    if (!box) return
    mx.set((event.clientX - box.left) / box.width - 0.5)
    my.set((event.clientY - box.top) / box.height - 0.5)
  }
  const onLeave = () => { mx.set(0); my.set(0) }

  return (
    <motion.div style={{ y: lift }} ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className="relative mx-auto w-full max-w-[560px] [perspective:1200px]">
      <div aria-hidden className="absolute inset-6 rounded-full opacity-60 blur-3xl" style={{ background: `conic-gradient(from 140deg, ${colorOf('food')}, ${colorOf('taxi')}, ${colorOf('quick')}, ${colorOf('shop')}, ${colorOf('food')})` }} />
      <motion.div style={{ rotateX: rx, rotateY: ry }} initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2 }} className="relative [transform-style:preserve-3d]">
        {hero.imageUrl ? (
          <img src={hero.imageUrl} alt="" className="relative z-10 mx-auto w-full max-w-[520px] object-contain drop-shadow-2xl" />
        ) : (
          <div className="relative flex items-center justify-center py-8">
            <PhoneMock service="taxi" scale={0.8} color={colorOf('taxi')} className="absolute -left-6 top-20 z-0 hidden -rotate-[8deg] sm:block" />
            <PhoneMock service="shop" scale={0.8} color={colorOf('shop')} className="absolute -right-6 top-24 z-0 hidden rotate-[8deg] sm:block" />
            <PhoneMock service="food" color={colorOf('food')} className="relative z-10" />
          </div>
        )}
        {hero.cards.map((card, i) => (
          <motion.div
            key={`${card.title}-${i}`}
            className={`absolute z-20 ${CARD_SPOTS[i % 4]}`}
            animate={{ y: [0, i % 2 ? 12 : -12, 0] }}
            transition={{ duration: 4.5 + i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 py-2.5 pl-2.5 pr-5 shadow-xl shadow-slate-900/10 backdrop-blur">
              <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: colorOf(card.key) }}><Icon name={card.icon} size={20} /></span>
              <span className="leading-tight">
                <span className="block text-[13px] font-extrabold text-slate-900">{card.title}</span>
                <span className="block text-[12px] font-medium text-slate-500">{card.text}</span>
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const { hero, apps } = useContent()
  const colorOf = useServiceColor()
  const featured = apps.items.find((a) => a.group === 'customer' && (a.androidUrl || a.iosUrl))

  return (
    <section id="top" className="relative overflow-hidden pb-20 pt-8 sm:pb-28 sm:pt-12 lg:pb-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full blur-[120px]" style={{ background: hexToRgba(colorOf('food'), 0.2) }} />
        <div className="absolute -right-32 top-0 h-[460px] w-[460px] rounded-full blur-[120px]" style={{ background: hexToRgba(colorOf('taxi'), 0.15) }} />
        <div className="absolute bottom-0 left-1/3 h-[380px] w-[380px] rounded-full blur-[120px]" style={{ background: hexToRgba(colorOf('quick'), 0.18) }} />
        <div className="absolute -bottom-20 right-0 h-[360px] w-[360px] rounded-full blur-[120px]" style={{ background: hexToRgba(colorOf('shop'), 0.15) }} />
        <div className="absolute inset-0 opacity-[0.4]" style={{ backgroundImage: 'linear-gradient(#e2e8f0 1px, transparent 1px), linear-gradient(90deg, #e2e8f0 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)', WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)' }} />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8">
        <div>
          {hero.eyebrow && (
            <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white/80 py-2 pl-3 pr-5 text-[12px] font-bold uppercase tracking-[0.16em] text-slate-600 shadow-sm backdrop-blur">
              <span className="flex gap-1">{CYCLE.map((k) => <i key={k} className="h-2 w-2 rounded-full" style={{ background: colorOf(k) }} />)}</span>
              {hero.eyebrow}
            </motion.span>
          )}
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="text-[2.75rem] font-black leading-[1.04] tracking-tight text-slate-900 sm:text-6xl lg:text-[4.2rem]">
            <span className="block">{hero.title}</span>
            <span className="block"><RotatingWord words={hero.words} />{hero.titleEnd}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }} className="mt-7 max-w-xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            {hero.subtitle}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="mt-10 flex flex-wrap gap-4">
            {hero.primaryCtaLabel && <PrimaryButton url={hero.primaryCtaUrl}>{hero.primaryCtaLabel}<ArrowRight size={18} /></PrimaryButton>}
            {hero.secondaryCtaLabel && <GhostButton url={hero.secondaryCtaUrl}>{hero.secondaryCtaLabel}</GhostButton>}
          </motion.div>
          {featured && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.55 }} className="mt-8"><StoreButtons androidUrl={featured.androidUrl} iosUrl={featured.iosUrl} /></motion.div>
          )}
          {hero.trust.length > 0 && (
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.65 }} className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-slate-200/80 pt-7">
              {hero.trust.map((item) => (
                <li key={item} className="flex items-center gap-2 text-[14px] font-semibold text-slate-600"><BadgeCheck size={18} className="text-emerald-600" />{item}</li>
              ))}
            </motion.ul>
          )}
        </div>
        <HeroVisual />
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
    <div className="relative overflow-hidden border-y border-slate-200/70 bg-white py-5" aria-hidden>
      <div className="landing-marquee flex w-max gap-12 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={`${w.text}-${i}`} className="flex items-center gap-12 text-[15px] font-bold text-slate-500">
            {w.text}
            <i className="h-2.5 w-2.5 rotate-45 rounded-sm" style={{ background: colorOf(w.key) }} />
          </span>
        ))}
      </div>
    </div>
  )
}
