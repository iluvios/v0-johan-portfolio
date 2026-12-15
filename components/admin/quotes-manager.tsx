"use client"

import type React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  CopyPlus,
  Download,
  ExternalLink,
  FileText,
  ImagePlus,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuotePaper } from "@/components/quote/quote-paper"
import type { AdminNotify } from "@/components/admin/admin-utils"
import {
  QUOTE_DOMAINS,
  QUOTE_STATUSES,
  addDaysIso,
  formatMoney,
  newQuoteContent,
  newQuoteExtra,
  newQuoteItem,
  newQuoteSection,
  quoteContentOf,
  quoteImagePath,
  quotePath,
  quotePdfPath,
  quoteTotals,
  quoteUrl,
  todayIso,
  type Quote,
  type QuoteContent,
  type QuoteDomain,
  type QuoteImage,
  type QuoteSection,
  type QuoteStatus,
} from "@/lib/quotes/model"

// Admin tab for quotes (cotizaciones): list, editor with a live preview of the client's page,
// and the share link (energymedia.com.co or asjohan.com) plus PDF.

const field =
  "w-full rounded-md border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/60 [color-scheme:dark]"

const STATUS_STYLE: Record<QuoteStatus, string> = {
  draft: "bg-slate-800 text-slate-300 border-slate-600",
  sent: "bg-blue-950/60 text-blue-300 border-blue-500/40",
  accepted: "bg-emerald-950/60 text-emerald-300 border-emerald-500/40",
  declined: "bg-red-950/50 text-red-300 border-red-500/30",
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    cache: "no-store",
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || `Error ${res.status}`)
  return data as T
}

function totalsLabel(quote: QuoteContent): string {
  const totals = quoteTotals(quote)
  const money = (v: number) => formatMoney(v, quote.currency, quote.language)
  const parts: string[] = []
  if (totals.once.count) parts.push(money(totals.once.total))
  if (totals.monthly.count) parts.push(`${money(totals.monthly.total)} / mes`)
  return parts.join(" + ") || "·"
}

function whatsappHref(quote: Quote, url: string): string {
  const digits = quote.client.phone.replace(/\D/g, "")
  const phone = digits.length === 10 && digits.startsWith("3") ? `57${digits}` : digits
  const name = quote.client.name.split(" ")[0]
  const text =
    quote.language === "es"
      ? `Hola${name ? ` ${name}` : ""}, te comparto la cotización${quote.subject ? ` de ${quote.subject.toLowerCase()}` : ""}: ${url}`
      : `Hi${name ? ` ${name}` : ""}, here is the quote${quote.subject ? ` for ${quote.subject}` : ""}: ${url}`
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
}

function mailHref(quote: Quote, url: string): string {
  const es = quote.language === "es"
  const subject = es ? `Cotización ${quote.number} · Energy Media` : `Quote ${quote.number} · Energy Media`
  const name = quote.client.name.split(" ")[0]
  const body = es
    ? `Hola${name ? ` ${name}` : ""},\n\nTe comparto la cotización. Puedes verla y descargarla en PDF aquí:\n${url}\n\nQuedo atento.\n${quote.sender.name}`
    : `Hi${name ? ` ${name}` : ""},\n\nHere is the quote. You can view it and download the PDF here:\n${url}\n\nBest,\n${quote.sender.name}`
  return `mailto:${quote.client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function QuotesManager({
  notify,
  openId,
  onOpenChange,
}: {
  notify: AdminNotify
  openId: string | null
  onOpenChange: (id: string | null) => void
}) {
  const [quotes, setQuotes] = useState<Quote[] | null>(null)
  const [domain, setDomain] = useState<QuoteDomain>("energymedia.com.co")

  const load = useCallback(async () => {
    try {
      setQuotes(await request<Quote[]>("/api/quotes"))
    } catch (error: any) {
      notify("error", error?.message || "No se pudieron cargar las cotizaciones.")
      setQuotes([])
    }
  }, [notify])

  useEffect(() => {
    load()
    const saved = window.localStorage.getItem("quote-domain")
    if (saved && (QUOTE_DOMAINS as readonly string[]).includes(saved)) setDomain(saved as QuoteDomain)
  }, [])

  const chooseDomain = (value: QuoteDomain) => {
    setDomain(value)
    window.localStorage.setItem("quote-domain", value)
  }

  const upsert = (quote: Quote) =>
    setQuotes((current) => [quote, ...(current ?? []).filter((q) => q.id !== quote.id)])

  const duplicate = async (quote: Quote) => {
    const today = todayIso()
    try {
      const copy = await request<Quote>("/api/quotes", {
        method: "POST",
        body: JSON.stringify({
          ...quoteContentOf(quote),
          number: "",
          status: "draft",
          issueDate: today,
          validUntil: addDaysIso(today, 15),
        }),
      })
      upsert(copy)
      notify("success", `Copia creada: ${copy.number}`)
      onOpenChange(String(copy.id))
    } catch (error: any) {
      notify("error", error?.message || "No se pudo duplicar.")
    }
  }

  const remove = async (quote: Quote) => {
    if (!confirm(`¿Eliminar la cotización ${quote.number}? No se puede deshacer y el link dejará de funcionar.`)) return
    try {
      await request(`/api/quotes/${quote.id}`, { method: "DELETE" })
      setQuotes((current) => (current ?? []).filter((q) => q.id !== quote.id))
      notify("success", `Cotización ${quote.number} eliminada.`)
      if (openId) onOpenChange(null)
    } catch (error: any) {
      notify("error", error?.message || "No se pudo eliminar.")
    }
  }

  const setStatus = async (quote: Quote, status: QuoteStatus) => {
    try {
      upsert(await request<Quote>(`/api/quotes/${quote.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...quoteContentOf(quote), status }),
      }))
    } catch (error: any) {
      notify("error", error?.message || "No se pudo actualizar el estado.")
    }
  }

  if (quotes === null) {
    return (
      <div className="flex items-center gap-3 py-16 text-slate-400">
        <Loader2 className="animate-spin" size={18} /> Cargando cotizaciones…
      </div>
    )
  }

  if (openId) {
    const existing = openId === "new" ? null : quotes.find((q) => String(q.id) === openId) ?? null
    if (openId !== "new" && !existing) {
      return (
        <div className="py-16 text-slate-400">
          No encontré esa cotización.{" "}
          <button className="text-cyan-300 underline" onClick={() => onOpenChange(null)}>
            Volver a la lista
          </button>
        </div>
      )
    }
    return (
      <QuoteEditor
        key={openId}
        initial={existing}
        previous={quotes[0] ?? null}
        domain={domain}
        onDomainChange={chooseDomain}
        notify={notify}
        onSaved={(quote, created) => {
          upsert(quote)
          if (created) onOpenChange(String(quote.id))
        }}
        onClose={() => onOpenChange(null)}
        onDelete={existing ? () => remove(existing) : undefined}
        onDuplicate={existing ? () => duplicate(existing) : undefined}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-400">
          Cada cotización tiene un link privado con la marca Energy Media y su PDF. Funciona en energymedia.com.co y
          asjohan.com.
        </p>
        <DomainToggle value={domain} onChange={chooseDomain} />
      </div>

      {quotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
          <FileText className="mx-auto mb-3 text-slate-500" />
          <p className="text-slate-300">Todavía no hay cotizaciones.</p>
          <Button onClick={() => onOpenChange("new")} className="ai-glow mt-4 gap-2">
            <Plus size={16} /> Nueva cotización
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800">
          {quotes.map((quote) => {
            const url = quoteUrl(quote.token, domain)
            return (
              <div
                key={quote.id}
                className="flex flex-col gap-3 border-b border-slate-800 bg-slate-900/40 p-4 last:border-b-0 lg:flex-row lg:items-center"
              >
                <button
                  type="button"
                  onClick={() => onOpenChange(String(quote.id))}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{quote.number}</span>
                    <span className="font-medium text-white">
                      {quote.client.company || quote.client.name || "Sin cliente"}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-sm text-slate-400">
                    {quote.subject || quote.title || "Sin asunto"} · {totalsLabel(quote)}
                  </div>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Estado"
                    value={quote.status}
                    onChange={(e) => setStatus(quote, e.target.value as QuoteStatus)}
                    className={`rounded-full border px-3 py-1 text-xs ${STATUS_STYLE[quote.status]} [color-scheme:dark]`}
                  >
                    {QUOTE_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <IconButton
                    title="Copiar link"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(url)
                        .then(() => notify("success", "Link copiado."))
                        .catch(() => notify("error", "No se pudo copiar."))
                    }
                  >
                    <Link2 size={15} />
                  </IconButton>
                  <IconButton title="Abrir" href={quotePath(quote.token)}>
                    <ExternalLink size={15} />
                  </IconButton>
                  <IconButton title="Descargar PDF" href={quotePdfPath(quote.token, true)}>
                    <Download size={15} />
                  </IconButton>
                  <IconButton title="Duplicar" onClick={() => duplicate(quote)}>
                    <CopyPlus size={15} />
                  </IconButton>
                  <IconButton title="Eliminar" onClick={() => remove(quote)} danger>
                    <Trash2 size={15} />
                  </IconButton>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function QuoteEditor({
  initial,
  previous,
  domain,
  onDomainChange,
  notify,
  onSaved,
  onClose,
  onDelete,
  onDuplicate,
}: {
  initial: Quote | null
  previous: Quote | null
  domain: QuoteDomain
  onDomainChange: (domain: QuoteDomain) => void
  notify: AdminNotify
  onSaved: (quote: Quote, created: boolean) => void
  onClose: () => void
  onDelete?: () => void
  onDuplicate?: () => void
}) {
  const [draft, setDraft] = useState<QuoteContent>(() =>
    initial ? quoteContentOf(initial) : newQuoteContent(previous ? quoteContentOf(previous) : null),
  )
  const [saved, setSaved] = useState<Quote | null>(initial)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  const update = (patch: Partial<QuoteContent>) => {
    setDraft((current) => ({ ...current, ...patch }))
    setDirty(true)
  }
  const updateClient = (patch: Partial<QuoteContent["client"]>) => update({ client: { ...draft.client, ...patch } })
  const updateSender = (patch: Partial<QuoteContent["sender"]>) => update({ sender: { ...draft.sender, ...patch } })
  const updateItem = (index: number, patch: Partial<QuoteContent["items"][number]>) =>
    update({ items: draft.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) })
  const moveItem = (index: number, delta: number) => {
    const items = [...draft.items]
    const target = index + delta
    if (target < 0 || target >= items.length) return
    ;[items[index], items[target]] = [items[target], items[index]]
    update({ items })
  }
  const updateExtra = (index: number, patch: Partial<QuoteContent["extras"][number]>) =>
    update({ extras: draft.extras.map((extra, i) => (i === index ? { ...extra, ...patch } : extra)) })

  // Sections are patched by id with functional updates, so an upload that finishes late never
  // overwrites what was typed meanwhile.
  const [uploading, setUploading] = useState<string | null>(null)
  const patchSection = (id: string, patch: (section: QuoteSection) => Partial<QuoteSection>) => {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((section) => (section.id === id ? { ...section, ...patch(section) } : section)),
    }))
    setDirty(true)
  }
  const moveSection = (index: number, delta: number) => {
    const sections = [...draft.sections]
    const target = index + delta
    if (target < 0 || target >= sections.length) return
    ;[sections[index], sections[target]] = [sections[target], sections[index]]
    update({ sections })
  }
  const uploadImages = async (sectionId: string, files: FileList | null) => {
    if (!files?.length) return
    setUploading(sectionId)
    try {
      for (const file of Array.from(files)) {
        const form = new FormData()
        form.append("file", file)
        const res = await fetch("/api/quotes/images", { method: "POST", body: form, credentials: "same-origin" })
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data?.error || "No se pudo subir la imagen.")
        const image: QuoteImage = { id: data.id, caption: "" }
        patchSection(sectionId, (section) => ({ images: [...section.images, image] }))
      }
    } catch (error: any) {
      notify("error", error?.message || "No se pudo subir la imagen.")
    } finally {
      setUploading(null)
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const quote = saved
        ? await request<Quote>(`/api/quotes/${saved.id}`, { method: "PUT", body: JSON.stringify(draft) })
        : await request<Quote>("/api/quotes", { method: "POST", body: JSON.stringify(draft) })
      setSaved(quote)
      setDraft(quoteContentOf(quote))
      setDirty(false)
      notify("success", saved ? "Cotización guardada." : `Cotización ${quote.number} creada.`)
      onSaved(quote, !saved)
    } catch (error: any) {
      notify("error", error?.message || "No se pudo guardar.")
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        if (!saving) save()
      }
    }
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("beforeunload", onUnload)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("beforeunload", onUnload)
    }
  })

  const money = (v: number) => formatMoney(v, draft.currency, draft.language)
  const url = saved ? quoteUrl(saved.token, domain) : ""
  const totals = useMemo(() => quoteTotals(draft), [draft])

  const close = () => {
    if (dirty && !confirm("Tienes cambios sin guardar. ¿Salir de todas formas?")) return
    onClose()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={close} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={16} /> Cotizaciones
        </button>
        <div className="flex flex-wrap items-center gap-2">
          {dirty && <span className="text-xs text-amber-300">Cambios sin guardar</span>}
          {onDuplicate && (
            <Button variant="outline" size="sm" onClick={onDuplicate} className="border-slate-700 text-slate-300">
              Duplicar
            </Button>
          )}
          {onDelete && (
            <Button variant="outline" size="sm" onClick={onDelete} className="border-red-500/40 text-red-300">
              <Trash2 size={14} /> Eliminar
            </Button>
          )}
          <Button onClick={save} disabled={saving} className="ai-glow gap-2">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saved ? "Guardar" : "Crear cotización"}
          </Button>
        </div>
      </div>

      {saved && (
        <div className="flex flex-col gap-3 rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-cyan-200">Link para el cliente</span>
            <DomainToggle value={domain} onChange={onDomainChange} />
          </div>
          <div className="flex flex-col gap-2 lg:flex-row">
            <input readOnly value={url} onFocus={(e) => e.target.select()} className={`${field} font-mono text-xs`} />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-slate-700 text-slate-200"
                onClick={() =>
                  navigator.clipboard
                    .writeText(url)
                    .then(() => notify("success", "Link copiado."))
                    .catch(() => notify("error", "No se pudo copiar."))
                }
              >
                <Copy size={14} /> Copiar
              </Button>
              <Button size="sm" variant="outline" className="border-slate-700 text-slate-200" asChild>
                <a href={quotePath(saved.token)} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} /> Abrir
                </a>
              </Button>
              <Button size="sm" variant="outline" className="border-slate-700 text-slate-200" asChild>
                <a href={quotePdfPath(saved.token, true)} target="_blank" rel="noreferrer">
                  <Download size={14} /> PDF
                </a>
              </Button>
              <Button size="sm" variant="outline" className="border-slate-700 text-slate-200" asChild>
                <a href={whatsappHref(saved, url)} target="_blank" rel="noreferrer">
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </Button>
              {saved.client.email && (
                <Button size="sm" variant="outline" className="border-slate-700 text-slate-200" asChild>
                  <a href={mailHref(saved, url)}>
                    <Mail size={14} /> Correo
                  </a>
                </Button>
              )}
            </div>
          </div>
          {dirty && <p className="text-xs text-amber-300">Guarda para que el link y el PDF muestren los últimos cambios.</p>}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="space-y-5">
          <Panel title="Datos generales">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Número" hint={saved ? undefined : "Se asigna al crear si lo dejas vacío"}>
                <input className={field} value={draft.number} onChange={(e) => update({ number: e.target.value })} placeholder="2026/001" />
              </Field>
              <Field label="Estado">
                <select className={field} value={draft.status} onChange={(e) => update({ status: e.target.value as QuoteStatus })}>
                  {QUOTE_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Idioma">
                <select className={field} value={draft.language} onChange={(e) => update({ language: e.target.value as QuoteContent["language"] })}>
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </Field>
              <Field label="Moneda">
                <select className={field} value={draft.currency} onChange={(e) => update({ currency: e.target.value as QuoteContent["currency"] })}>
                  <option value="COP">COP (pesos)</option>
                  <option value="USD">USD (dólares)</option>
                </select>
              </Field>
              <Field label="Ciudad">
                <input className={field} value={draft.city} onChange={(e) => update({ city: e.target.value })} placeholder="Medellín" />
              </Field>
              <Field label="Fecha">
                <input type="date" className={field} value={draft.issueDate} onChange={(e) => update({ issueDate: e.target.value })} />
              </Field>
              <Field label="Válida hasta">
                <input type="date" className={field} value={draft.validUntil} onChange={(e) => update({ validUntil: e.target.value })} />
              </Field>
              <Field label="Vigencia rápida">
                <div className="flex gap-2">
                  {[15, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => update({ validUntil: addDaysIso(draft.issueDate, days) })}
                      className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:border-cyan-500/60 hover:text-white"
                    >
                      {days} días
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </Panel>

          <Panel title="Cliente">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nombre de contacto">
                <input className={field} value={draft.client.name} onChange={(e) => updateClient({ name: e.target.value })} placeholder="Fabio Pérez" />
              </Field>
              <Field label="Empresa">
                <input className={field} value={draft.client.company} onChange={(e) => updateClient({ company: e.target.value })} placeholder="Megafoto" />
              </Field>
              <Field label="NIT / CC">
                <input className={field} value={draft.client.taxId} onChange={(e) => updateClient({ taxId: e.target.value })} />
              </Field>
              <Field label="Correo">
                <input type="email" className={field} value={draft.client.email} onChange={(e) => updateClient({ email: e.target.value })} />
              </Field>
              <Field label="Celular (para WhatsApp)">
                <input className={field} value={draft.client.phone} onChange={(e) => updateClient({ phone: e.target.value })} placeholder="300 123 4567" />
              </Field>
            </div>
          </Panel>

          <Panel title="Propuesta">
            <div className="space-y-3">
              <Field label="Asunto (va en la franja superior)">
                <input className={field} value={draft.subject} onChange={(e) => update({ subject: e.target.value })} placeholder="Cotización administración de publicidad" />
              </Field>
              <Field label="Título">
                <input className={field} value={draft.title} onChange={(e) => update({ title: e.target.value })} placeholder="Propuesta administración" />
              </Field>
              <Field label="Saludo e introducción" hint="Deja una línea en blanco entre párrafos. Las líneas que empiezan con - salen como viñetas.">
                <textarea
                  className={`${field} min-h-[130px]`}
                  value={draft.intro}
                  onChange={(e) => update({ intro: e.target.value })}
                  placeholder={"¡Saludos Fabio!\n\nEn este documento te dejamos lo que incluye la propuesta según lo hablado en la reunión:"}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Lo que incluye y valor">
            <div className="space-y-3">
              {draft.items.map((item, index) => (
                <div key={item.id} className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <div className="flex gap-2">
                    <input
                      className={field}
                      value={item.name}
                      onChange={(e) => updateItem(index, { name: e.target.value })}
                      placeholder="Administración de pauta digital"
                    />
                    <select
                      aria-label="Cobro"
                      className={`${field} w-auto`}
                      value={item.billing}
                      onChange={(e) => updateItem(index, { billing: e.target.value as "once" | "monthly" })}
                    >
                      <option value="once">Pago único</option>
                      <option value="monthly">Mensual</option>
                    </select>
                  </div>
                  <textarea
                    className={`${field} min-h-[96px]`}
                    value={item.description}
                    onChange={(e) => updateItem(index, { description: e.target.value })}
                    placeholder={"Un entregable por línea\nCreación de 3 campañas publicitarias\nCreación de 3 piezas audiovisuales"}
                  />
                  <input
                    className={field}
                    value={item.group}
                    onChange={(e) => updateItem(index, { group: e.target.value })}
                    placeholder="Grupo (opcional): los ítems con el mismo grupo forman una tabla"
                    aria-label="Grupo"
                  />
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="w-24 text-xs text-slate-400">
                      Cantidad
                      <input
                        type="number"
                        min={0}
                        step="any"
                        className={`${field} mt-1`}
                        value={item.quantity}
                        onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                      />
                    </label>
                    <label className="w-28 text-xs text-slate-400">
                      Unidad
                      <input
                        className={`${field} mt-1`}
                        value={item.unit}
                        onChange={(e) => updateItem(index, { unit: e.target.value })}
                        placeholder="h"
                      />
                    </label>
                    <label className="w-44 text-xs text-slate-400">
                      Valor unitario
                      <input
                        type="number"
                        step="any"
                        className={`${field} mt-1`}
                        value={item.unitPrice || ""}
                        onChange={(e) => updateItem(index, { unitPrice: Number(e.target.value) })}
                        placeholder="550000"
                      />
                    </label>
                    <span className="pb-2 text-sm text-slate-300">
                      = {money((item.quantity || 0) * (item.unitPrice || 0))}
                      {item.billing === "monthly" ? " / mes" : ""}
                    </span>
                    <div className="ml-auto flex gap-1">
                      <IconButton title="Subir" onClick={() => moveItem(index, -1)}>
                        <ArrowUp size={14} />
                      </IconButton>
                      <IconButton title="Bajar" onClick={() => moveItem(index, 1)}>
                        <ArrowDown size={14} />
                      </IconButton>
                      <IconButton
                        title="Quitar ítem"
                        danger
                        onClick={() => update({ items: draft.items.filter((_, i) => i !== index) })}
                      >
                        <Trash2 size={14} />
                      </IconButton>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" className="border-slate-700 text-slate-200" onClick={() => update({ items: [...draft.items, newQuoteItem("once")] })}>
                  <Plus size={14} /> Ítem de pago único
                </Button>
                <Button variant="outline" size="sm" className="border-slate-700 text-slate-200" onClick={() => update({ items: [...draft.items, newQuoteItem("monthly")] })}>
                  <Plus size={14} /> Ítem mensual
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Descuento %">
                  <input type="number" min={0} max={100} step="any" className={field} value={draft.discountPercent || ""} onChange={(e) => update({ discountPercent: Number(e.target.value) })} placeholder="0" />
                </Field>
                <Field label="IVA %" hint="Déjalo en 0 si no cobras IVA">
                  <input type="number" min={0} max={100} step="any" className={field} value={draft.taxPercent || ""} onChange={(e) => update({ taxPercent: Number(e.target.value) })} placeholder="0" />
                </Field>
              </div>
              <p className="text-sm text-slate-300">
                {totals.once.count > 0 && <>Pago único: <b className="text-white">{money(totals.once.total)}</b> </>}
                {totals.monthly.count > 0 && <>Mensual: <b className="text-white">{money(totals.monthly.total)}</b></>}
              </p>
            </div>
          </Panel>

          <Panel title="Bloques adicionales" hint="Por ejemplo «Presupuestos de publicidad». Líneas como «Mínimo: $300.000 al mes» muestran la etiqueta en negrita.">
            <div className="space-y-3">
              {draft.extras.map((extra, index) => (
                <div key={extra.id} className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <div className="flex gap-2">
                    <input className={field} value={extra.title} onChange={(e) => updateExtra(index, { title: e.target.value })} placeholder="Presupuestos de publicidad" />
                    <IconButton title="Quitar bloque" danger onClick={() => update({ extras: draft.extras.filter((_, i) => i !== index) })}>
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                  <textarea
                    className={`${field} min-h-[72px]`}
                    value={extra.body}
                    onChange={(e) => updateExtra(index, { body: e.target.value })}
                    placeholder={"Mínimo: $300.000 al mes\nRecomendado: $600.000 o más"}
                  />
                </div>
              ))}
              <Button variant="outline" size="sm" className="border-slate-700 text-slate-200" onClick={() => update({ extras: [...draft.extras, newQuoteExtra()] })}>
                <Plus size={14} /> Agregar bloque
              </Button>
            </div>
          </Panel>

          <Panel
            title="Secciones con pantallazos"
            hint="Cada sección va en su propia página después de la primera, para explicar un ítem con fotos del trabajo terminado. Con secciones, la primera página muestra los ítems en tablas."
          >
            <div className="space-y-3">
              {draft.sections.map((section, index) => (
                <div key={section.id} className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3">
                  <div className="flex gap-2">
                    <input
                      className={field}
                      value={section.title}
                      onChange={(e) => patchSection(section.id, () => ({ title: e.target.value }))}
                      placeholder="Integración con Cuenti"
                    />
                    <IconButton title="Subir" onClick={() => moveSection(index, -1)}>
                      <ArrowUp size={14} />
                    </IconButton>
                    <IconButton title="Bajar" onClick={() => moveSection(index, 1)}>
                      <ArrowDown size={14} />
                    </IconButton>
                    <IconButton
                      title="Quitar sección"
                      danger
                      onClick={() => update({ sections: draft.sections.filter((s) => s.id !== section.id) })}
                    >
                      <Trash2 size={14} />
                    </IconButton>
                  </div>
                  <textarea
                    className={`${field} min-h-[110px]`}
                    value={section.body}
                    onChange={(e) => patchSection(section.id, () => ({ body: e.target.value }))}
                    placeholder={"Qué se hizo y por qué importa.\n\n- Un logro por línea"}
                  />
                  {section.images.length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {section.images.map((image, imageIndex) => (
                        <div key={image.id} className="space-y-1 rounded-md border border-slate-800 p-2">
                          <img src={quoteImagePath(image.id)} alt="" className="aspect-video w-full rounded object-cover object-top" />
                          <div className="flex gap-1">
                            <input
                              className={`${field} py-1 text-xs`}
                              value={image.caption}
                              onChange={(e) =>
                                patchSection(section.id, (s) => ({
                                  images: s.images.map((img, i) => (i === imageIndex ? { ...img, caption: e.target.value } : img)),
                                }))
                              }
                              placeholder="Pie de foto"
                            />
                            <IconButton
                              title="Quitar imagen"
                              danger
                              onClick={() => patchSection(section.id, (s) => ({ images: s.images.filter((_, i) => i !== imageIndex) }))}
                            >
                              <Trash2 size={14} />
                            </IconButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500/50">
                    {uploading === section.id ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                    {uploading === section.id ? "Subiendo…" : "Agregar pantallazos"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      multiple
                      className="sr-only"
                      disabled={uploading !== null}
                      onChange={(e) => {
                        uploadImages(section.id, e.target.files)
                        e.target.value = ""
                      }}
                    />
                  </label>
                  <p className="text-[11px] text-slate-500">La primera imagen va grande; las demás, en dos columnas.</p>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-200"
                onClick={() => update({ sections: [...draft.sections, newQuoteSection()] })}
              >
                <Plus size={14} /> Agregar sección
              </Button>
            </div>
          </Panel>

          <Panel title="Condiciones">
            <div className="space-y-3">
              <Field label="Forma de pago">
                <textarea className={`${field} min-h-[64px]`} value={draft.paymentTerms} onChange={(e) => update({ paymentTerms: e.target.value })} />
              </Field>
              <Field label="Condiciones" hint="Una por línea">
                <textarea
                  className={`${field} min-h-[96px]`}
                  value={draft.notes}
                  onChange={(e) => update({ notes: e.target.value })}
                  placeholder={"El presupuesto de pauta se paga directamente a Meta y Google.\nIncluye dos rondas de ajustes por pieza."}
                />
              </Field>
            </div>
          </Panel>

          <Panel title="Firma">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Nombre">
                <input className={field} value={draft.sender.name} onChange={(e) => updateSender({ name: e.target.value })} />
              </Field>
              <Field label="Móvil">
                <input className={field} value={draft.sender.phone} onChange={(e) => updateSender({ phone: e.target.value })} />
              </Field>
              <Field label="Correo">
                <input className={field} value={draft.sender.email} onChange={(e) => updateSender({ email: e.target.value })} />
              </Field>
            </div>
            <p className="mt-2 text-xs text-slate-500">Las nuevas cotizaciones copian la firma, la forma de pago y las condiciones de la última.</p>
          </Panel>
        </div>

        <div className="xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:self-start xl:overflow-y-auto">
          <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">Vista previa</p>
          <div className="rounded-2xl bg-[#080e1c] p-3 sm:p-5">
            <QuotePaper quote={draft} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs text-slate-400">
      <span className="mb-1 block">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-slate-500">{hint}</span>}
    </label>
  )
}

function DomainToggle({ value, onChange }: { value: QuoteDomain; onChange: (value: QuoteDomain) => void }) {
  return (
    <div className="inline-flex rounded-full border border-slate-700 p-0.5 text-xs" role="group" aria-label="Dominio del link">
      {QUOTE_DOMAINS.map((domain) => (
        <button
          key={domain}
          type="button"
          onClick={() => onChange(domain)}
          aria-pressed={value === domain}
          className={`rounded-full px-3 py-1 transition-colors ${
            value === domain ? "bg-cyan-400 text-slate-950" : "text-slate-400 hover:text-white"
          }`}
        >
          {domain}
        </button>
      ))}
    </div>
  )
}

function IconButton({
  title,
  onClick,
  href,
  danger,
  children,
}: {
  title: string
  onClick?: () => void
  href?: string
  danger?: boolean
  children: React.ReactNode
}) {
  const className = `inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 text-slate-300 transition-colors ${
    danger ? "hover:border-red-500/50 hover:text-red-300" : "hover:border-cyan-500/50 hover:text-white"
  }`
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" title={title} aria-label={title} className={className}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} title={title} aria-label={title} className={className}>
      {children}
    </button>
  )
}
