import { useRef, useState } from "react"
import { toast } from "sonner"
import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react"
import { websiteLandingAPI } from "@food/api"
import { ICON_NAMES } from "../../../../LandingPage/components/ui"

/* The inputs the Website Landing Page editor is built from (see websiteLandingSchema.js). */

const input = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
const labelClass = "mb-1 block text-xs font-bold uppercase tracking-wide text-neutral-500"

const errorText = (err, fallback) => err?.response?.data?.message || err?.message || fallback

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className={labelClass}>{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-neutral-400">{hint}</span>}
  </label>
)

/** An image: preview, upload from the computer, or paste a link; the file goes to the server and the link is stored. */
const ImageField = ({ label, hint, value, onChange }) => {
  const pick = useRef(null)
  const [busy, setBusy] = useState(false)

  const upload = async (file) => {
    if (!file) return
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) return toast.error("Use a PNG, JPG, WebP or GIF image.")
    if (file.size > 6 * 1024 * 1024) return toast.error("The image is larger than 6 MB.")
    setBusy(true)
    try {
      const response = await websiteLandingAPI.upload(file)
      const url = response?.data?.data?.url
      if (!url) throw new Error("The upload did not return an address.")
      onChange(url)
      toast.success("Image uploaded. Remember to save.")
    } catch (err) {
      toast.error(errorText(err, "Could not upload the image."))
    } finally {
      setBusy(false)
      if (pick.current) pick.current.value = ""
    }
  }

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="flex items-start gap-3">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-neutral-300 bg-neutral-50" style={{ backgroundImage: "linear-gradient(45deg,#f1f5f9 25%,transparent 25%,transparent 75%,#f1f5f9 75%),linear-gradient(45deg,#f1f5f9 25%,transparent 25%,transparent 75%,#f1f5f9 75%)", backgroundSize: "12px 12px", backgroundPosition: "0 0,6px 6px" }}>
          {busy ? <Loader2 className="animate-spin text-neutral-400" size={22} /> : value ? <img src={value} alt="" className="h-full w-full object-contain" /> : <ImagePlus className="text-neutral-300" size={26} />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => pick.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
              <ImagePlus size={14} /> {value ? "Replace image" : "Upload image"}
            </button>
            {value && (
              <button type="button" disabled={busy} onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-50">
                <X size={14} /> Remove
              </button>
            )}
          </div>
          <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="or paste an image link" className={`${input} !py-1.5 !text-xs`} />
          {hint && <p className="text-xs text-neutral-400">{hint}</p>}
        </div>
        <input ref={pick} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </div>
  )
}

const StringsField = ({ label, hint, value = [], onChange, max = 8 }) => (
  <div>
    <span className={labelClass}>{label}</span>
    <div className="space-y-2">
      {value.map((text, i) => (
        <div key={i} className="flex gap-2">
          <input type="text" value={text} onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))} className={input} />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-neutral-200 text-neutral-400 hover:border-rose-200 hover:text-rose-600"><Trash2 size={15} /></button>
        </div>
      ))}
      {value.length < max && (
        <button type="button" onClick={() => onChange([...value, ""])} className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"><Plus size={14} /> Add</button>
      )}
    </div>
    {hint && <span className="mt-1 block text-xs text-neutral-400">{hint}</span>}
  </div>
)

export const FieldRenderer = ({ field, value, onChange }) => {
  const { type, label, hint } = field
  if (type === "text" || type === "url") {
    return <Field label={label} hint={hint}><input type="text" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={input} inputMode={type === "url" ? "url" : undefined} spellCheck={type !== "url"} /></Field>
  }
  if (type === "textarea") {
    return <Field label={label} hint={hint}><textarea rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${input} resize-y`} /></Field>
  }
  if (type === "number") {
    return <Field label={label} hint={hint}><input type="number" min="0" value={value ?? 0} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} className={input} /></Field>
  }
  if (type === "select") {
    return (
      <Field label={label} hint={hint}>
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={input}>
          {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
    )
  }
  if (type === "icon") {
    return (
      <Field label={label} hint={hint}>
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={input}>
          {ICON_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </Field>
    )
  }
  if (type === "color") {
    return (
      <Field label={label} hint={hint}>
        <div className="flex items-center gap-2">
          <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(value || "") ? value : "#000000"} onChange={(e) => onChange(e.target.value.toUpperCase())} className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-300 bg-white p-1" />
          <input type="text" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${input} font-mono`} maxLength={7} />
        </div>
      </Field>
    )
  }
  if (type === "toggle") {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white px-4 py-3">
        <span className="text-sm font-semibold text-neutral-800">{label}</span>
        <button type="button" role="switch" aria-checked={Boolean(value)} onClick={() => onChange(!value)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-emerald-500" : "bg-neutral-300"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${value ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </label>
    )
  }
  if (type === "image") return <ImageField label={label} hint={hint} value={value} onChange={onChange} />
  if (type === "strings") return <StringsField label={label} hint={hint} value={value} onChange={onChange} max={field.max} />
  if (type === "list") return <ListField field={field} value={value} onChange={onChange} />
  return null
}

export const FieldGrid = ({ fields, value = {}, onChange }) => (
  <div className="grid gap-5 md:grid-cols-2">
    {fields.map((field) => {
      const wide = ["textarea", "list", "image", "strings", "toggle"].includes(field.type) ? (field.type === "toggle" ? "" : "md:col-span-2") : ""
      return (
        <div key={field.key} className={wide}>
          <FieldRenderer field={field} value={value[field.key]} onChange={(next) => onChange({ ...value, [field.key]: next })} />
        </div>
      )
    })}
  </div>
)

/** A list of objects: add, remove, reorder; each item opens to its own fields. */
const ListField = ({ field, value = [], onChange }) => {
  const [open, setOpen] = useState(0)
  const max = field.max || 20
  const set = (i, item) => onChange(value.map((v, j) => (j === i ? item : v)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
    setOpen(j)
  }
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className={labelClass}>{field.label} <span className="font-normal normal-case text-neutral-400">({value.length}/{max})</span></span>
        <button type="button" disabled={value.length >= max} onClick={() => { onChange([...value, JSON.parse(JSON.stringify(field.newItem))]); setOpen(value.length) }} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"><Plus size={14} /> Add</button>
      </div>
      {value.length === 0 && <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-5 text-center text-sm text-neutral-400">Nothing added yet.</p>}
      <div className="space-y-2.5">
        {value.map((item, i) => {
          const isOpen = open === i
          return (
            <div key={i} className="rounded-xl border border-neutral-200 bg-neutral-50/60">
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                  <ChevronDown size={16} className={`shrink-0 text-neutral-400 transition ${isOpen ? "rotate-180" : ""}`} />
                  <span className="truncate text-sm font-bold text-neutral-800">{String(item?.[field.itemTitle] || "").trim() || `${field.label.replace(/s$/, "")} ${i + 1}`}</span>
                </button>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-white hover:text-neutral-700 disabled:opacity-30"><ArrowUp size={14} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-white hover:text-neutral-700 disabled:opacity-30"><ArrowDown size={14} /></button>
                <button type="button" onClick={() => { onChange(value.filter((_, j) => j !== i)); setOpen(-1) }} aria-label="Remove" className="grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14} /></button>
              </div>
              {isOpen && <div className="border-t border-neutral-200 bg-white p-4"><FieldGrid fields={field.fields} value={item} onChange={(next) => set(i, next)} /></div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
