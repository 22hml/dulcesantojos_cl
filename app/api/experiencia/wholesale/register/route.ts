import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  const businessName = String(body.businessName || "").trim();
  const rut = String(body.rut || "").trim();

  if (!email || !businessName) {
    return NextResponse.json({ error: "Email y nombre comercial requeridos" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("wholesale_accounts").insert({
    email,
    business_name: businessName,
    rut: rut || null,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Ya existe una solicitud con ese email" }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: "Solicitud recibida. Un administrador debe aprobar tu cuenta.",
  });
}