import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'
import {
  Apple, ArrowRight, BadgeCheck, Bike, Car, Clock, CreditCard, Gift, Headphones, Heart, Leaf, Mail, MapPin, Navigation, Package,
  Percent, Phone, Play, ShieldCheck, ShoppingBag, ShoppingCart, Smartphone, Sparkles, Star, Store, Truck, Users, Utensils, Wallet, Zap, Plane,
} from 'lucide-react'

/* Everything the sections share: the brand colours, icons, the scroll reveal, headings and store buttons. */

export const ICONS = {
  Apple, ArrowRight, BadgeCheck, Bike, Car, Clock, CreditCard, Gift, Headphones, Heart, Leaf, Mail, MapPin, Navigation, Package,
  Percent, Phone, Play, ShieldCheck, ShoppingBag, ShoppingCart, Smartphone, Sparkles, Star, Store, Truck, Users, Utensils, Wallet, Zap, Plane,
}
export const ICON_NAMES = Object.keys(ICONS).filter((name) => !['Apple', 'Play', 'ArrowRight'].includes(name))
export const Icon = ({ name, ...props }) => {
  const Component = ICONS[name] || Sparkles
  return <Component {...props} />
}

const ContentContext = createContext(null)
export const ContentProvider = ContentContext.Provider
export const useContent = () => useContext(ContentContext)

/** The brand colour of a service key (food / quick / taxi / shop), from the admin's colours. */
export const useServiceColor = () => {
  const { colors } = useContent()
  return (key) => colors?.[key] || colors?.food || '#1A73E8'
}

export const hexToRgba = (hex, alpha) => {
  const h = String(hex || '').replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full || '1A73E8', 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

/** Links on the page: anchors scroll smoothly, everything else opens normally. */
export const linkProps = (url) => {
  const target = String(url || '#')
  if (/^https?:\/\//i.test(target)) return { href: target, target: '_blank', rel: 'noopener noreferrer' }
  // On the other pages of the site a "#section" link goes to that section of the home page.
  if (target.startsWith('#') && target.length > 1 && typeof window !== 'undefined' && window.location.pathname !== '/') return { href: `/${target}` }
  return { href: target }
}

export const scrollToTarget = (event, url) => {
  const target = String(url || '')
  if (!target.startsWith('#') || target.length < 2) return
  const node = document.getElementById(target.slice(1))
  if (!node) return
  event.preventDefault()
  const top = node.getBoundingClientRect().top + window.scrollY - 76
  window.scrollTo({ top, behavior: 'smooth' })
}

export const Container = ({ className = '', children }) => (
  <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
)

/** Fades and lifts its content in as it scrolls into view. */
export const Reveal = ({ children, delay = 0, y = 28, className = '', as = 'div', once = true }) => {
  const MotionTag = motion[as] || motion.div
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  )
}

export const SectionHeading = ({ eyebrow, title, subtitle, align = 'center', light = false }) => (
  <Reveal className={`mb-12 sm:mb-16 ${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-2xl'}`}>
    {eyebrow && (
      <span className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${light ? 'bg-white/10 text-white' : 'bg-slate-900/5 text-slate-600'}`}>
        <span className="flex gap-0.5">
          {['food', 'taxi', 'quick', 'shop'].map((k) => (
            <i key={k} className="h-1.5 w-1.5 rounded-full" style={{ background: `var(--c-${k})` }} />
          ))}
        </span>
        {eyebrow}
      </span>
    )}
    <h2 className={`text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl ${light ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
    {subtitle && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${light ? 'text-slate-300' : 'text-slate-600'}`}>{subtitle}</p>}
  </Reveal>
)

/** A number that counts up when it comes into view. */
export const Counter = ({ value, suffix = '' }) => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (!inView) return undefined
    const controls = animate(0, Number(value) || 0, { duration: 1.6, ease: 'easeOut', onUpdate: (v) => setShown(Math.round(v)) })
    return () => controls.stop()
  }, [inView, value])
  return (
    <span ref={ref}>
      {shown.toLocaleString('en-IN')}
      {suffix}
    </span>
  )
}

/** Google Play and App Store buttons for one app. A missing link shows "Coming soon" instead of a dead button. */
export const StoreButtons = ({ androidUrl, iosUrl, dark = false, size = 'md' }) => {
  const pad = size === 'lg' ? 'px-5 py-3' : 'px-4 py-2.5'
  const base = `group inline-flex items-center gap-3 rounded-2xl text-left transition-all ${pad}`
  const live = dark ? 'bg-white text-slate-900 hover:-translate-y-0.5 hover:shadow-xl' : 'bg-slate-900 text-white hover:-translate-y-0.5 hover:shadow-xl'
  const soon = dark ? 'cursor-default border border-white/20 bg-white/5 text-white/60' : 'cursor-default border border-slate-200 bg-slate-100 text-slate-500'
  const Button = ({ url, icon: IconComponent, small, big }) =>
    url ? (
      <a {...linkProps(url)} className={`${base} ${live}`}>
        <IconComponent size={size === 'lg' ? 26 : 22} />
        <span className="leading-tight">
          <span className="block text-[10px] font-semibold uppercase tracking-wider opacity-70">{small}</span>
          <span className="block text-[15px] font-bold">{big}</span>
        </span>
      </a>
    ) : (
      <span className={`${base} ${soon}`} aria-disabled="true">
        <IconComponent size={size === 'lg' ? 26 : 22} />
        <span className="leading-tight">
          <span className="block text-[10px] font-semibold uppercase tracking-wider">Coming soon</span>
          <span className="block text-[15px] font-bold">{big}</span>
        </span>
      </span>
    )
  return (
    <div className="flex flex-wrap gap-3">
      <Button url={androidUrl} icon={Play} small="Get it on" big="Google Play" />
      <Button url={iosUrl} icon={Apple} small="Download on the" big="App Store" />
    </div>
  )
}

export const PrimaryButton = ({ url, children, className = '', onClick, ...rest }) => (
  <a
    {...linkProps(url)}
    onClick={(event) => {
      scrollToTarget(event, url)
      onClick?.(event)
    }}
    className={`inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-7 py-3.5 text-[15px] font-bold text-white shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xl ${className}`}
    {...rest}
  >
    {children}
  </a>
)

export const GhostButton = ({ url, children, className = '' }) => (
  <a
    {...linkProps(url)}
    onClick={(event) => scrollToTarget(event, url)}
    className={`inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-white px-7 py-3.5 text-[15px] font-bold text-slate-800 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg ${className}`}
  >
    {children}
  </a>
)
