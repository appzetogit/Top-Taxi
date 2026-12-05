import { useEffect, useState } from 'react'

/** The text of one of the website's pages (about_us, careers, newsroom, ...) as saved in the admin. */
export default function useSitePage(api, key) {
  const [state, setState] = useState({ html: '', loading: true })
  useEffect(() => {
    let cancelled = false
    api.get('/common/landing-page/settings')
      .then((res) => { if (!cancelled) setState({ html: res?.data?.pages?.[key] || '', loading: false }) })
      .catch(() => { if (!cancelled) setState({ html: '', loading: false }) })
    return () => { cancelled = true }
  }, [api, key])
  return state
}
