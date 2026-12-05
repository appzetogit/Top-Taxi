import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import { motion, useScroll, useSpring } from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import useWebsiteContent from './content/useWebsiteContent'
import { ContentProvider } from './components/ui'
import { Navbar, TopBar } from './components/Header'
import Hero, { Ticker } from './components/Hero'
import Services from './components/Services'
import { Apps, Contact, CtaBanner, Faq, Features, HowItWorks, Partners, Showcase, Stats, Testimonials } from './components/Sections'
import Footer from './components/Footer'
import './landing.css'

const setMeta = (selector, attr, key, value) => {
  if (!value) return
  let node = document.head.querySelector(selector)
  if (!node) {
    node = document.createElement('meta')
    node.setAttribute(attr, key)
    document.head.appendChild(node)
  }
  node.setAttribute('content', value)
}

/** The public website at "/": everything on it comes from Master > Website Landing Page. */
export default function LandingPage() {
  const { content, ready } = useWebsiteContent()
  const [showTop, setShowTop] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.2 })

  // Title, description, share preview and the tab icon follow the admin's content.
  useEffect(() => {
    const { seo, brand } = content
    document.title = seo.title || `${brand.name} - ${brand.tagline}`
    setMeta('meta[name="description"]', 'name', 'description', seo.description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.description)
    setMeta('meta[property="og:image"]', 'property', 'og:image', seo.shareImageUrl || brand.logoUrl)
    setMeta('meta[name="theme-color"]', 'name', 'theme-color', content.colors.food)
    if (brand.faviconUrl) {
      let link = document.head.querySelector('link[rel="icon"]')
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = brand.faviconUrl
    }
  }, [content])

  // Smooth scrolling on desktop; phones keep their native feel.
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 1024 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    })
    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const colors = content.colors
  const style = {
    '--c-food': colors.food,
    '--c-taxi': colors.taxi,
    '--c-quick': colors.quick,
    '--c-shop': colors.shop,
    '--c-ink': colors.ink,
    fontFamily: "'Poppins', 'Inter', system-ui, sans-serif",
  }

  return (
    <ContentProvider value={content}>
      <div className="landing-root min-h-screen overflow-x-clip bg-white text-slate-900 antialiased" style={style} data-ready={ready}>
        <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left" aria-hidden>
          <div className="h-full w-full" style={{ background: `linear-gradient(90deg, ${colors.food}, ${colors.taxi}, ${colors.quick}, ${colors.shop})` }} />
        </motion.div>

        <TopBar />
        <Navbar />
        <main>
          <Hero />
          <Ticker />
          <Services />
          <Stats />
          <HowItWorks />
          <Features />
          <Apps />
          <Showcase />
          <Testimonials />
          <Partners />
          <Faq />
          <Contact />
          <CtaBanner />
        </main>
        <Footer />

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className={`fixed bottom-6 right-6 z-50 grid h-12 w-12 place-items-center rounded-full bg-slate-900 text-white shadow-xl transition-all duration-300 hover:-translate-y-1 ${showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
        >
          <ArrowUp size={20} />
        </button>
      </div>
    </ContentProvider>
  )
}
