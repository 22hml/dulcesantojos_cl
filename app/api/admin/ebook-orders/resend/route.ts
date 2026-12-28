import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { resendEbookPdfEmail } from "@/lib/ebook-mp-order";

export async function POST(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const orderId = Number(body.orderId);
  if (!orderId) {
    return NextResponse.json({ error: "orderId requerido" }, { status: 400 });
  }

  try {
    await resendEbookPdfEmail(orderId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "No se pudo reenviar";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}