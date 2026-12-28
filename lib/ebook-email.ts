import { readFile } from "fs/promises";
import path from "path";
import { EBOOK_EMAIL_ATTACH_MAX_BYTES } from "@/lib/ebook-pdf-storage";
import { formatCLP } from "@/lib/format";
import { isValidEmail } from "@/types/delivery";
const SIGNED_URL_SECONDS = 7 * 24 * 60 * 60;

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Dulces Antojos <pedidos@dulcesantojos.cl>";
  return { apiKey, from };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const templateCache = new Map<string, string>();

async function loadTemplate(fileName: string): Promise<string> {
  const cached = templateCache.get(fileName);
  if (cached) return cached;
  const template = await readFile(path.join(process.cwd(), fileName), "utf8");
  templateCache.set(fileName, template);
  return template;
}

type TemplateContext = Record<string, string | boolean>;

function renderIfBlocks(template: string, context: TemplateContext): string {
  return template.replace(
    /{{#if\s+([a-zA-Z0-9_]+)}}([\s\S]*?)(?:{{else}}([\s\S]*?))?{{\/if}}/g,
    (_match, key: string, truthyBlock: string, falsyBlock = "") =>
      context[key] ? truthyBlock : falsyBlock
  );
}

function renderVariables(template: string, context: TemplateContext): string {
  return template.replace(/{{([a-zA-Z0-9_]+)}}/g, (_match, key: string) => {
    const value = context[key];
    if (typeof value === "string") return escapeHtml(value);
    if (typeof value === "boolean") return String(value);
    return "";
  });
}

function renderTemplate(template: string, context: TemplateContext): string {
  const withConditionals = renderIfBlocks(template, context);
  return renderVariables(withConditionals, context);
}

export type EbookDeliveryPayload = {
  orderId: number;
  customerName: string;
  customerEmail: string;
  ebookTitle: string;
  coverUrl: string | null;
  amountClp: number;
  pdfBuffer: Buffer | null;
  pdfFilename: string;
  signedDownloadUrl: string | null;
};

async function sendResendEmailWithAttachment({
  to,
  subject,
  text,
  html,
  attachments,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
  attachments?: { filename: string; content: string }[];
}) {
  const { apiKey, from } = getResendConfig();
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada; correo e-book no enviado.");
    return;
  }

  const body: Record<string, unknown> = {
    from,
    to,
    subject,
    html,
    text,
  };
  if (attachments?.length) {
    body.attachments = attachments;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend falló (${res.status}): ${detail}`);
  }
}

export async function sendEbookDeliveryEmail(payload: EbookDeliveryPayload) {
  const email = payload.customerEmail.trim();
  if (!isValidEmail(email)) {
    throw new Error("Correo del comprador inválido");
  }

  const downloadUrl = payload.signedDownloadUrl?.trim() || "";
  const pdfAttached =
    Boolean(payload.pdfBuffer && payload.pdfBuffer.length > 0) &&
    payload.pdfBuffer!.length <= EBOOK_EMAIL_ATTACH_MAX_BYTES;

  const template = await loadTemplate("email-ebook.html");
  const html = renderTemplate(template, {
    customer_name: payload.customerName.trim() || "Cliente",
    ebook_title: payload.ebookTitle,
    cover_url: payload.coverUrl || "",
    amount_fmt: formatCLP(payload.amountClp),
    order_id: String(payload.orderId),
    download_url: downloadUrl,
    pdf_attached: pdfAttached,
  });

  const text = [
    `Hola ${payload.customerName},`,
    "",
    `Gracias por comprar "${payload.ebookTitle}" en Dulces Antojos.`,
    `Total: ${formatCLP(payload.amountClp)} · Pedido #${payload.orderId}`,
    "",
    pdfAttached
      ? "Tu PDF va adjunto en este correo (también tienes el botón de descarga por 7 días)."
      : "Tu PDF es muy pesado para adjuntarlo: usa el botón «Descargar PDF» del correo (enlace seguro válido 7 días).",
    downloadUrl ? `Descarga directa (7 días): ${downloadUrl}` : null,
    "",
    "Si no ves el correo, revisa Spam o Promociones.",
    "",
    "Equipo Dulces Antojos · Santiago",
  ]
    .filter(Boolean)
    .join("\n");

  const attachments: { filename: string; content: string }[] = [];
  if (pdfAttached && payload.pdfBuffer) {
    attachments.push({
      filename: payload.pdfFilename,
      content: payload.pdfBuffer.toString("base64"),
    });
  }

  await sendResendEmailWithAttachment({
    to: email,
    subject: `Tu e-book: ${payload.ebookTitle} — Dulces Antojos`,
    text,
    html,
    attachments: attachments.length ? attachments : undefined,
  });
}

export async function buildSignedEbookPdfUrl(
  pdfPath: string
): Promise<string | null> {
  const { createAdminClient } = await import("@/lib/supabase-admin");
  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from("ebooks-private")
    .createSignedUrl(pdfPath, SIGNED_URL_SECONDS);

  if (error || !data?.signedUrl) {
    console.error("createSignedUrl ebooks:", error?.message);
    return null;
  }
  return data.signedUrl;
}

export async function getEbookPdfByteSize(
  pdfPath: string
): Promise<number | null> {
  const { createAdminClient } = await import("@/lib/supabase-admin");
  const supabase = createAdminClient();
  const parts = pdfPath.split("/").filter(Boolean);
  if (parts.length === 0) return null;
  const name = parts.pop()!;
  const dir = parts.join("/");
  const { data, error } = await supabase.storage
    .from("ebooks-private")
    .list(dir, { search: name, limit: 5 });

  if (error || !data?.length) return null;
  const row = data.find((f) => f.name === name);
  const size = row?.metadata?.size;
  return typeof size === "number" && size > 0 ? size : null;
}

export async function downloadEbookPdf(pdfPath: string): Promise<Buffer | null> {
  const { createAdminClient } = await import("@/lib/supabase-admin");
  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from("ebooks-private")
    .download(pdfPath);

  if (error || !data) {
    console.error("download ebook pdf:", error?.message);
    return null;
  }
  const arrayBuffer = await data.arrayBuffer();
  return Buffer.from(arrayBuffer);
}