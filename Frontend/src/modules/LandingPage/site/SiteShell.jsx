import { useEffect } from 'react'
import useWebsiteContent from '../content/useWebsiteContent'
import { ContentProvider } from '../components/ui'
import { Navbar, TopBar } from '../components/Header'
import Footer from '../components/Footer'
import { CtaBanner } from '../components/Sections'
import '../landing.css'

/**
 * The frame every public page of the website shares (About, Careers, Newsroom, Terms, Privacy...):
 * the same top bar, menu and footer as the home page, so the site feels like one product.
 */
export default function SiteShell({ children, cta = true }) {
  const { content } = useWebsiteContent()
  const colors = content.colors

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const favicon = content.brand.faviconUrl
    if (!favicon) return
    let link = document.head.querySelector('link[rel="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = favicon
  }, [content.brand.faviconUrl])

  return (
    <ContentProvider value={content}>
      <div
        className="landing-root min-h-screen overflow-x-clip bg-white text-slate-900 antialiased"
        style={{ '--c-food': colors.food, '--c-taxi': colors.taxi, '--c-quick': colors.quick, '--c-shop': colors.shop, '--c-ink': colors.ink, fontFamily: "'Poppins', 'Inter', system-ui, sans-serif" }}
      >
        <TopBar />
        <Navbar />
        <main>{children}</main>
        {cta && <CtaBanner />}
        <Footer />
      </div>
    </ContentProvider>
  )
}
