import { useEffect, useState } from 'react'
import { WEBSITE_LANDING_DEFAULTS } from './defaultContent'

/*
 * The website's content: what the admin saved (laid over the defaults on the server), with the
 * brand, logo and contact details of the platform filling whatever the editor left blank.
 * If the server cannot be reached the page still renders, from the built-in defaults.
 */

const apiBase = () => {
  const env = typeof import.meta !== 'undefined' ? String(import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/$/, '') : ''
  try {
    if (env && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(env)) return env
    if (env && typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return env
  } catch { /* fall through */ }
  return '/api/v1'
}

const getJson = async (path) => {
  const response = await fetch(`${apiBase()}${path}`, { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(String(response.status))
  const body = await response.json()
  return body?.data ?? body
}

const clone = (value) => JSON.parse(JSON.stringify(value))

const withBrand = (content, profile) => {
  const next = clone(content)
  const phone = profile?.phone?.number ? `${profile.phone.countryCode || ''} ${profile.phone.number}`.trim() : ''
  next.brand = {
    ...next.brand,
    name: next.brand.name || profile?.companyName || 'Gogo',
    logoUrl: next.brand.logoUrl || profile?.logo?.url || '',
    faviconUrl: next.brand.faviconUrl || profile?.favicon?.url || '',
  }
  next.contact = {
    ...next.contact,
    email: next.contact.email || profile?.email || '',
    phone: next.contact.phone || phone,
    address: next.contact.address || [profile?.address, profile?.state, profile?.pincode].filter(Boolean).join(', '),
  }
  next.topBar = { ...next.topBar, email: next.topBar.email || next.contact.email, phone: next.topBar.phone || next.contact.phone }
  return next
}

export default function useWebsiteContent() {
  const [state, setState] = useState({ content: withBrand(WEBSITE_LANDING_DEFAULTS, null), ready: false })

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([getJson('/platform/website/landing'), getJson('/food/admin/business-settings/public')]).then(([landing, profile]) => {
      if (cancelled) return
      const base = landing.status === 'fulfilled' && landing.value?.services ? landing.value : WEBSITE_LANDING_DEFAULTS
      const brand = profile.status === 'fulfilled' ? profile.value?.settings || profile.value : null
      setState({ content: withBrand(base, brand), ready: true })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
