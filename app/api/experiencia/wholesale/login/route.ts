import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { createAdminClient } from "@/lib/supabase-admin";
import { wholesaleSessionCookieHeader } from "@/lib/experiencia/wholesale-session";

export async function POST(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const { email, accessCode } = await req.json();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const code = String(accessCode || "").trim();

  if (!normalizedEmail || !code) {
    return NextResponse.json({ error: "Email y código requeridos" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("wholesale_accounts")
    .select("id,status,access_code,business_name")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }
  if (data.status !== "approved") {
    return NextResponse.json({ error: "Cuenta pendiente de aprobación" }, { status: 403 });
  }
  if (!data.access_code || data.access_code !== code) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

  const res = NextResponse.json({
    ok: true,
    business_name: data.business_name,
  });
  res.headers.set("Set-Cookie", wholesaleSessionCookieHeader(data.id));
  return res;
}