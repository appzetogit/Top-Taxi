import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { Container, hexToRgba, useContent } from '../components/ui'

/** The coloured title block at the top of an inner page. */
export default function PageHero({ title, subtitle, eyebrow, service = 'food', icon: IconComponent, crumbs = [] }) {
  const { colors } = useContent()
  const color = colors[service] || colors.food
  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 pb-14 pt-10 sm:pb-20 sm:pt-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full blur-[110px]" style={{ background: hexToRgba(color, 0.22) }} />
        <div className="absolute -right-24 top-0 h-[360px] w-[360px] rounded-full blur-[110px]" style={{ background: hexToRgba(colors.taxi, 0.12) }} />
        <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '24px 24px', maskImage: 'linear-gradient(to bottom, black, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)' }} />
      </div>
      <Container>
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-1.5 text-[13px] font-semibold text-slate-500">
          <a href="/" className="hover:text-slate-900">Home</a>
          {crumbs.map((crumb) => (
            <span key={crumb} className="flex items-center gap-1.5"><ChevronRight size={14} /><span className="text-slate-800">{crumb}</span></span>
          ))}
        </nav>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="max-w-3xl">
          {IconComponent && (
            <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl text-white" style={{ background: color, boxShadow: `0 18px 34px -12px ${hexToRgba(color, 0.65)}` }}>
              <IconComponent size={30} />
            </span>
          )}
          {eyebrow && <p className="mb-3 text-[13px] font-extrabold uppercase tracking-[0.2em]" style={{ color }}>{eyebrow}</p>}
          <h1 className="text-4xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">{title}</h1>
          {subtitle && <p className="mt-5 text-lg leading-relaxed text-slate-600 sm:text-xl">{subtitle}</p>}
        </motion.div>
      </Container>
    </section>
  )
}
