import { useEffect, useMemo, useState } from 'react'
import { useContent } from '../components/ui'

/*
 * Text written in the admin (HTML, or plain text with numbered headings) shown as a clean article.
 * HTML is cleaned before it is shown: scripts, frames, inline handlers and javascript: links are removed.
 */

const decode = (raw) =>
  String(raw || '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x2F;/g, '/')

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Plain text -> HTML: "1. Heading" or a short line before a paragraph becomes a heading. */
const fromPlainText = (text) => {
  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  return blocks
    .map((block, i) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
      if (lines.length === 1 && i === 0 && lines[0].length < 90) return `<h1>${escapeHtml(lines[0])}</h1>`
      if (lines.length === 1 && /^(\d+[.)]\s+|[A-Z][^.!?]{2,70}$)/.test(lines[0]) && lines[0].length < 90) return `<h2>${escapeHtml(lines[0])}</h2>`
      if (/^(\d+[.)]\s+)/.test(lines[0]) && lines.length > 1 && lines[0].length < 90) {
        return `<h2>${escapeHtml(lines[0])}</h2><p>${lines.slice(1).map(escapeHtml).join('<br/>')}</p>`
      }
      if (lines.every((l) => /^[-*\u2022]\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${escapeHtml(l.replace(/^[-*\u2022]\s+/, ''))}</li>`).join('')}</ul>`
      return `<p>${lines.map(escapeHtml).join('<br/>')}</p>`
    })
    .join('')
}

const slug = (text, used) => {
  const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section'
  let id = base
  let n = 2
  while (used.has(id)) id = `${base}-${n++}`
  used.add(id)
  return id
}

export const prepare = (raw) => {
  const decoded = decode(raw).trim()
  if (!decoded) return { html: '', toc: [] }
  const source = /<\/?[a-z][\s\S]*>/i.test(decoded) ? decoded : fromPlainText(decoded)
  const doc = new DOMParser().parseFromString(`<div>${source}</div>`, 'text/html')
  doc.querySelectorAll('script, style, iframe, object, embed, link, meta, form, base').forEach((n) => n.remove())
  doc.querySelectorAll('*').forEach((node) => {
    for (const attr of [...node.attributes]) {
      const name = attr.name.toLowerCase()
      if (name.startsWith('on') || name === 'style' || name === 'srcdoc' || ((name === 'href' || name === 'src') && /^\s*(javascript|data|vbscript):/i.test(attr.value))) node.removeAttribute(attr.name)
    }
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') || ''
      if (/^https?:\/\//i.test(href)) { node.setAttribute('target', '_blank'); node.setAttribute('rel', 'noopener noreferrer') }
    }
  })
  // the page has its own title, so a leading <h1> in the content is dropped from the body
  const first = doc.body.firstElementChild?.firstElementChild
  const toc = []
  const used = new Set()
  doc.querySelectorAll('h1, h2, h3').forEach((h, i) => {
    if (h === first && h.tagName === 'H1') return
    const id = slug(h.textContent || '', used)
    h.id = id
    if (h.tagName !== 'H3') toc.push({ id, label: (h.textContent || '').replace(/^\d+[.)]\s*/, '').trim() || `Section ${i + 1}` })
  })
  if (first && first.tagName === 'H1') first.remove()
  return { html: doc.body.firstElementChild.innerHTML, toc }
}

export const Article = ({ html, className = '' }) => (
  <article className={`site-prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
)

/** A sticky list of the article's headings; the one being read is highlighted. */
export const Toc = ({ items }) => {
  const { colors } = useContent()
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!items.length) return undefined
    const nodes = items.map((i) => document.getElementById(i.id)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-90px 0px -65% 0px' })
    nodes.forEach((n) => observer.observe(n))
    return () => observer.disconnect()
  }, [items])
  if (items.length < 2) return null
  return (
    <nav aria-label="On this page" className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.18em] text-slate-400">On this page</p>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} className={`block rounded-lg px-3 py-2 text-[14px] font-semibold leading-snug transition-colors ${active === item.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`} style={active === item.id ? { background: colors.ink } : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export const useArticle = (raw) => useMemo(() => prepare(raw), [raw])
