import { Loader2 } from 'lucide-react'
import SiteShell from './SiteShell'
import PageHero from './PageHero'
import { Article, Toc, useArticle } from './RichContent'
import { Container, linkProps, useContent } from '../components/ui'

const LINKS = [
  ['About us', '/taxi/about'],
  ['Careers', '/taxi/careers'],
  ['Newsroom', '/taxi/newsroom'],
  ['Terms and conditions', '/terms'],
  ['Privacy policy', '/privacy'],
  ['Refund policy', '/taxi/refund'],
]

const QuickLinks = ({ current }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5">
    <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.18em] text-slate-400">More about Gogo</p>
    <ul className="space-y-1">
      {LINKS.map(([label, href]) => (
        <li key={href}>
          <a {...linkProps(href)} className={`block rounded-lg px-3 py-2 text-[14px] font-semibold transition-colors ${current === href ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>{label}</a>
        </li>
      ))}
    </ul>
  </div>
)

const ContactCard = ({ heading }) => {
  const { contact } = useContent()
  if (!contact.email && !contact.phone) return null
  return (
    <div className="rounded-2xl bg-slate-950 p-6 text-white">
      <p className="text-[16px] font-extrabold">{heading}</p>
      {contact.email && <a href={`mailto:${contact.email}`} className="mt-3 block break-words text-[15px] text-slate-300 hover:text-white">{contact.email}</a>}
      {contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="mt-1 block text-[15px] text-slate-300 hover:text-white">{contact.phone}</a>}
    </div>
  )
}

/** An inner page: title block, the admin's text as an article, and a side column. */
export default function InfoLayout({ path, eyebrow, title, subtitle, icon, service, crumbs, html, loading, empty, before, after, contactHeading = 'Questions? Talk to us' }) {
  const article = useArticle(html)
  return (
    <SiteShell>
      <PageHero eyebrow={eyebrow} title={title} subtitle={subtitle} icon={icon} service={service} crumbs={crumbs} />
      {before}
      <Container className="py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm shadow-slate-900/5 sm:p-12">
            {loading ? (
              <div className="grid place-items-center py-20"><Loader2 className="animate-spin text-slate-300" size={30} /></div>
            ) : article.html ? (
              <Article html={article.html} />
            ) : (
              <p className="py-10 text-center text-slate-500">{empty || 'This page is being updated. Please check back soon.'}</p>
            )}
          </div>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <Toc items={article.toc} />
            <ContactCard heading={contactHeading} />
            <QuickLinks current={path} />
          </aside>
        </div>
      </Container>
      {after}
    </SiteShell>
  )
}
