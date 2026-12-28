"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { formatCLP } from "@/lib/format";
import { slugifyTitle } from "@/lib/ebook-pricing";
import { isSupabaseStorageUrl } from "@/lib/image-optimization";
import {
  uploadEbookPdfWithPreview,
  validateEbookPdfFile,
  type EbookPdfUploadError,
  type EbookPdfUploadProgress,
} from "@/lib/client-ebook-pdf-upload";
import { EBOOK_PDF_MAX_BYTES, formatBytesMb } from "@/lib/ebook-pdf-storage";
import type { Ebook, EbookOrder } from "@/types/ebook";

const PDF_PROGRESS_LABEL: Record<EbookPdfUploadProgress, string> = {
  validating: "Validando…",
  "main-url": "Preparando subida…",
  "main-upload": "Subiendo PDF a Supabase…",
  "preview-build": "Generando vista previa (2 páginas)…",
  "preview-url": "Preparando vista previa…",
  "preview-upload": "Subiendo vista previa…",
  done: "Listo",
};

type EbookOrderRow = EbookOrder & {
  ebooks?: { title?: string; slug?: string } | { title?: string; slug?: string }[];
};

const emptyEbook = (): Partial<Ebook> => ({
  title: "",
  slug: "",
  description: "",
  price_clp: 25000,
  promo_price_clp: null,
  promo_ends_at: null,
  price_usd: null,
  external_usd_url: null,
  cover_url: null,
  pdf_path: null,
  sort_order: 0,
  active: false,
});

export default function EbooksAdminPanel({ inputCls }: { inputCls: string }) {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [ebookOrders, setEbookOrders] = useState<EbookOrderRow[]>([]);
  const [editing, setEditing] = useState<Partial<Ebook> | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfMeta, setPdfMeta] = useState<{ filename?: string; size?: number }>(
    {}
  );
  const [resendingId, setResendingId] = useState<number | null>(null);
  const [pdfUploadStep, setPdfUploadStep] = useState<string | null>(null);
  const [pdfAlert, setPdfAlert] = useState<EbookPdfUploadError | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, oRes] = await Promise.all([
        fetch("/api/admin/ebooks"),
        fetch("/api/admin/ebook-orders"),
      ]);
      if (eRes.ok) setEbooks(await eRes.json());
      if (oRes.ok) setEbookOrders(await oRes.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function saveEbook() {
    if (!editing?.title || editing.price_clp == null) return;
    const payload = {
      ...editing,
      slug:
        editing.slug?.trim() ||
        slugifyTitle(editing.title) ||
        `ebook-${Date.now()}`,
    };
    const isNew = !editing.id;
    const res = await fetch("/api/admin/ebooks", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditing(null);
      setPdfMeta({});
      loadAll();
    } else {
      const data = await res.json();
      alert(data.error || "Error al guardar");
    }
  }

  async function uploadCover(file: File) {
    setUploadingCover(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "ebooks");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    setUploadingCover(false);
    if (res.ok) {
      const data = await res.json();
      setEditing((prev) => ({ ...prev, cover_url: data.url }));
    } else {
      const data = await res.json();
      alert(data.error || "Error al subir imagen");
    }
  }

  async function uploadPdf(file: File) {
    if (!editing?.id) {
      setPdfAlert({
        title: "Guarda el e-book primero",
        message:
          "Crea o guarda el e-book para obtener un ID y luego podrás subir el PDF.",
      });
      return;
    }

    const localCheck = validateEbookPdfFile(file);
    if (localCheck) {
      setPdfAlert(localCheck);
      return;
    }

    setUploadingPdf(true);
    setPdfUploadStep(PDF_PROGRESS_LABEL.validating);
    setPdfAlert(null);

    try {
      const result = await uploadEbookPdfWithPreview(file, editing.id, (step) => {
        setPdfUploadStep(PDF_PROGRESS_LABEL[step]);
      });
      setEditing((prev) => ({ ...prev, pdf_path: result.path }));
      setPdfMeta({
        filename: result.filename,
        size: result.size,
      });
      if (!result.previewUploaded) {
        setPdfAlert({
          title: "PDF subido",
          message: `El archivo principal (${formatBytesMb(result.size)}) se subió bien, pero no se pudo generar la vista previa en el navegador. Los visitantes verán la portada hasta que vuelvas a subir el PDF.`,
        });
      }
    } catch (err) {
      if (err && typeof err === "object" && "title" in err && "message" in err) {
        setPdfAlert(err as EbookPdfUploadError);
      } else {
        setPdfAlert({
          title: "No se pudo subir el PDF",
          message:
            err instanceof Error
              ? err.message
              : `Revisa tu conexión. Máximo ${formatBytesMb(EBOOK_PDF_MAX_BYTES)} por archivo.`,
        });
      }
    } finally {
      setUploadingPdf(false);
      setPdfUploadStep(null);
    }
  }

  async function resendPdf(orderId: number) {
    setResendingId(orderId);
    const res = await fetch("/api/admin/ebook-orders/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    setResendingId(null);
    if (res.ok) {
      alert("PDF reenviado");
      loadAll();
    } else {
      const data = await res.json();
      alert(data.error || "No se pudo reenviar");
    }
  }

  function ebookTitle(row: EbookOrderRow): string {
    const e = row.ebooks;
    if (Array.isArray(e)) return e[0]?.title || `E-book #${row.ebook_id}`;
    return e?.title || `E-book #${row.ebook_id}`;
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-theme pb-3">
        <h2 className="font-bebas text-2xl tracking-wide text-theme">E-books</h2>
        {loading && (
          <p className="text-sm text-theme-muted">Actualizando…</p>
        )}
      </div>

      {!editing ? (
        <button
          type="button"
          onClick={() => setEditing(emptyEbook())}
          className="mb-4 rounded bg-gold px-4 py-2 text-sm font-bold text-black"
        >
          + Nuevo e-book
        </button>
      ) : (
        <div className="mb-6 rounded-lg border border-gold/30 bg-theme-card p-4 sm:p-6">
          <h3 className="mb-4 font-bebas text-xl text-theme">
            {editing.id ? "Editar e-book" : "Nuevo e-book"}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-theme-muted">
                Título *
              </label>
              <input
                className={inputCls}
                value={editing.title || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: e.target.value,
                    slug:
                      editing.id != null
                        ? editing.slug
                        : slugifyTitle(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">Slug</label>
              <input
                className={inputCls}
                value={editing.slug || ""}
                onChange={(e) =>
                  setEditing({ ...editing, slug: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">
                Orden
              </label>
              <input
                type="number"
                className={inputCls}
                value={editing.sort_order ?? 0}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    sort_order: Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-theme-muted">
                Descripción
              </label>
              <textarea
                className={`${inputCls} min-h-[100px]`}
                value={editing.description || ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">
                Precio CLP *
              </label>
              <input
                type="number"
                className={inputCls}
                value={editing.price_clp ?? 0}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price_clp: Number(e.target.value),
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">
                Precio promo CLP
              </label>
              <input
                type="number"
                className={inputCls}
                value={editing.promo_price_clp ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    promo_price_clp: e.target.value
                      ? Number(e.target.value)
                      : null,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">
                Promo hasta
              </label>
              <input
                type="datetime-local"
                className={inputCls}
                value={
                  editing.promo_ends_at
                    ? editing.promo_ends_at.slice(0, 16)
                    : ""
                }
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    promo_ends_at: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-theme-muted">
                Precio USD
              </label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={editing.price_usd ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    price_usd: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs text-theme-muted">
                Link pago USD externo
              </label>
              <input
                className={inputCls}
                value={editing.external_usd_url || ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    external_usd_url: e.target.value,
                  })
                }
                placeholder="https://… (opcional; si vacío usa WhatsApp)"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-theme sm:col-span-2">
              <input
                type="checkbox"
                checked={editing.active === true}
                onChange={(e) =>
                  setEditing({ ...editing, active: e.target.checked })
                }
              />
              Publicado (visible en /ebooks)
            </label>
            <div className="sm:col-span-2 rounded border border-dashed border-theme p-3">
              <p className="mb-2 text-xs font-medium uppercase text-theme-muted">
                Portada
              </p>
              {editing.cover_url && (
                <div className="relative mb-2 h-32 w-24 overflow-hidden rounded border border-theme">
                  <Image
                    src={editing.cover_url}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized={!isSupabaseStorageUrl(editing.cover_url)}
                  />
                </div>
              )}
              <label className="cursor-pointer rounded border border-theme px-3 py-2 text-sm">
                {uploadingCover ? "Subiendo…" : "Subir imagen"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadCover(f);
                  }}
                />
              </label>
            </div>
            <div className="sm:col-span-2 rounded border border-dashed border-theme p-3">
              <p className="mb-2 text-xs font-medium uppercase text-theme-muted">
                PDF privado (máx. {formatBytesMb(EBOOK_PDF_MAX_BYTES)} · subida
                directa a Supabase)
              </p>
              {editing.pdf_path && (
                <p className="mb-2 text-xs text-theme-muted">
                  Ruta: {editing.pdf_path}
                  {pdfMeta.filename && (
                    <>
                      <br />
                      Archivo: {pdfMeta.filename} (
                      {pdfMeta.size
                        ? `${(pdfMeta.size / 1024 / 1024).toFixed(2)} MB`
                        : ""}
                      )
                    </>
                  )}
                </p>
              )}
              {uploadingPdf && pdfUploadStep && (
                <p className="mb-2 text-xs font-medium text-gold">
                  {pdfUploadStep}
                </p>
              )}
              <label
                className={`cursor-pointer rounded border border-theme px-3 py-2 text-sm ${
                  uploadingPdf ? "pointer-events-none opacity-60" : ""
                }`}
              >
                {uploadingPdf ? "Subiendo…" : "Subir / reemplazar PDF"}
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  disabled={!editing.id}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadPdf(f);
                  }}
                />
              </label>
              {!editing.id && (
                <p className="mt-2 text-xs text-theme-muted">
                  Guarda una vez para obtener ID y subir el PDF al bucket
                  privado.
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={saveEbook}
              className="rounded bg-gold px-4 py-2 text-sm font-bold text-black"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setPdfMeta({});
              }}
              className="rounded border border-theme px-4 py-2 text-sm text-theme-muted"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="mb-8 space-y-3">
        {ebooks.map((ebook) => (
          <div
            key={ebook.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-theme bg-theme-card p-4"
          >
            <div>
              <p className="font-semibold text-theme">
                {ebook.title}{" "}
                <span
                  className={`text-xs ${ebook.active ? "text-green-400" : "text-theme-muted"}`}
                >
                  {ebook.active ? "· Publicado" : "· Borrador"}
                </span>
              </p>
              <p className="text-xs text-theme-muted">
                /ebooks · {ebook.slug} · {formatCLP(ebook.price_clp)}
                {ebook.pdf_path ? " · PDF ✓" : " · Sin PDF"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(ebook)}
              className="rounded border border-theme px-3 py-1 text-sm text-gold"
            >
              Editar
            </button>
          </div>
        ))}
      </div>

      <h3 className="mb-3 font-bebas text-xl text-theme">Ventas e-books</h3>
      <div className="space-y-3">
        {ebookOrders.length === 0 && (
          <p className="text-sm text-theme-muted">Aún no hay compras.</p>
        )}
        {ebookOrders.map((row) => (
          <div
            key={row.id}
            className="rounded-lg border border-theme bg-theme-card p-4 text-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-theme">
                  {row.customer_name} · {row.customer_email}
                </p>
                <p className="text-theme-muted">
                  {ebookTitle(row)} · {formatCLP(row.amount_clp)} ·{" "}
                  <span className="uppercase">{row.status}</span>
                </p>
                <p className="text-xs text-theme-muted">
                  PDF:{" "}
                  {row.pdf_sent_at
                    ? `enviado ${new Date(row.pdf_sent_at).toLocaleString("es-CL")}`
                    : row.delivery_status || "pendiente"}
                </p>
              </div>
              {row.status === "paid" && (
                <button
                  type="button"
                  disabled={resendingId === row.id}
                  onClick={() => resendPdf(row.id)}
                  className="rounded border border-gold px-3 py-1 text-xs font-semibold text-gold"
                >
                  {resendingId === row.id ? "Enviando…" : "Reenviar PDF"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {pdfAlert && (
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-alert-title"
        >
          <div className="max-w-md rounded-lg border border-gold/30 bg-theme-elevated p-6 shadow-2xl">
            <h4
              id="pdf-alert-title"
              className="font-bebas text-xl tracking-wide text-theme"
            >
              {pdfAlert.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-theme-muted">
              {pdfAlert.message}
            </p>
            <button
              type="button"
              onClick={() => setPdfAlert(null)}
              className="mt-5 w-full rounded bg-gold py-2.5 text-sm font-bold text-black"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </section>
  );
}