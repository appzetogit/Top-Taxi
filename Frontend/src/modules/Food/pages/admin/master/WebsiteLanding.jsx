import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ExternalLink, Loader2, RotateCcw, Save } from "lucide-react"
import { websiteLandingAPI } from "@food/api"
import { FieldGrid } from "./WebsiteLandingFields"
import { WEBSITE_TABS } from "./websiteLandingSchema"

/**
 * Master > Pages & Social Media > Website Landing Page.
 *
 * Everything on the public website at "/" is edited here: text, links, colours, which sections
 * show, the Google Play and App Store link of every app, and every picture (uploaded, not
 * pasted). The page reads what is saved here the next time it loads (core/website/).
 */

const errorText = (err, fallback) => err?.response?.data?.message || err?.message || fallback

/** Reads and writes `a.b.c` inside the content object without mutating it. */
const getAt = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj)
const setAt = (obj, path, value) => {
  const [head, ...rest] = path.split(".")
  return { ...obj, [head]: rest.length ? setAt(obj?.[head] || {}, rest.join("."), value) : value }
}

export default function WebsiteLanding() {
  const [content, setContent] = useState(null)
  const [meta, setMeta] = useState({ customized: false, updatedAt: null, updatedBy: "" })
  const [tab, setTab] = useState(WEBSITE_TABS[0].id)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const response = await websiteLandingAPI.get()
      const data = response?.data?.data
      setContent(data.content)
      setMeta({ customized: data.customized, updatedAt: data.updatedAt, updatedBy: data.updatedBy })
      setDirty(false)
    } catch (err) {
      setError(errorText(err, "Could not load the website content."))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Leaving with unsaved edits is almost always a mistake.
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const active = useMemo(() => WEBSITE_TABS.find((t) => t.id === tab) || WEBSITE_TABS[0], [tab])

  const change = (path, value) => {
    setContent((current) => setAt(current, path, value))
    setDirty(true)
  }

  const save = async () => {
    setSaving(true)
    try {
      const response = await websiteLandingAPI.save(content)
      const data = response?.data?.data
      setContent(data.content)
      setMeta({ customized: data.customized, updatedAt: data.updatedAt, updatedBy: data.updatedBy })
      setDirty(false)
      toast.success("Saved. The website shows it within a minute.")
    } catch (err) {
      toast.error(errorText(err, "Could not save."))
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (!window.confirm("Go back to the original content? Everything you changed here (including links and pictures) is replaced.")) return
    setSaving(true)
    try {
      const response = await websiteLandingAPI.reset()
      const data = response?.data?.data
      setContent(data.content)
      setMeta({ customized: false, updatedAt: null, updatedBy: "" })
      setDirty(false)
      toast.success("Back to the original content.")
    } catch (err) {
      toast.error(errorText(err, "Could not reset."))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="animate-spin text-neutral-400" size={28} /></div>
  if (error || !content) {
    return (
      <div className="mx-auto max-w-xl p-8 text-center">
        <p className="mb-4 text-sm font-semibold text-rose-600">{error || "Nothing to show."}</p>
        <button type="button" onClick={load} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white">Try again</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-28">
      <div className="sticky top-0 z-20 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-lg font-black text-neutral-900">Website Landing Page</h1>
            <p className="text-xs text-neutral-500">
              {meta.customized ? `Last saved${meta.updatedBy ? ` by ${meta.updatedBy}` : ""}${meta.updatedAt ? ` on ${new Date(meta.updatedAt).toLocaleString("en-IN")}` : ""}` : "Showing the original content. Nothing saved yet."}
              {dirty && <span className="ml-2 font-bold text-amber-600">Unsaved changes</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-50"><ExternalLink size={14} /> View website</a>
            <button type="button" onClick={reset} disabled={saving || !meta.customized} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-50 disabled:opacity-40"><RotateCcw size={14} /> Original content</button>
            <button type="button" onClick={save} disabled={saving || !dirty} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50">
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save changes
            </button>
          </div>
        </div>
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-2 sm:px-6">
          {WEBSITE_TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-bold transition ${tab === t.id ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}>{t.label}</button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
        <p className="text-sm text-neutral-500">{active.hint}</p>
        {active.groups.map((group) => (
          <section key={group.title} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="mb-5 text-sm font-black uppercase tracking-wider text-neutral-800">{group.title}</h2>
            <FieldGrid fields={group.fields} value={getAt(content, group.path) || {}} onChange={(next) => change(group.path, next)} />
          </section>
        ))}
      </div>
    </div>
  )
}
