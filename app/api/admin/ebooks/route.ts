import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isAdminSession } from "@/lib/admin-auth";
import { slugifyTitle } from "@/lib/ebook-pricing";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET() {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ebooks")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}

function numOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json();
  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "Título requerido" }, { status: 400 });
  }
  const slug =
    String(body.slug || "").trim() || slugifyTitle(title) || `ebook-${Date.now()}`;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ebooks")
    .insert({
      title,
      slug,
      description: body.description?.trim() || null,
      cover_url: body.cover_url || null,
      pdf_path: body.pdf_path || null,
      price_clp: Number(body.price_clp) || 0,
      promo_price_clp: numOrNull(body.promo_price_clp),
      promo_ends_at: body.promo_ends_at || null,
      price_usd: numOrNull(body.price_usd),
      external_usd_url: body.external_usd_url?.trim() || null,
      sort_order: Number(body.sort_order) || 0,
      active: body.active === true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  revalidateTag("published-ebooks");
  return NextResponse.json(data);
}

export async function PATCH(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json();
  const id = Number(body.id);
  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.title != null) patch.title = String(body.title).trim();
  if (body.slug != null) patch.slug = String(body.slug).trim();
  if (body.description != null) patch.description = body.description || null;
  if (body.cover_url != null) patch.cover_url = body.cover_url || null;
  if (body.pdf_path != null) patch.pdf_path = body.pdf_path || null;
  if (body.price_clp != null) patch.price_clp = Number(body.price_clp);
  if (body.promo_price_clp !== undefined)
    patch.promo_price_clp = numOrNull(body.promo_price_clp);
  if (body.promo_ends_at !== undefined)
    patch.promo_ends_at = body.promo_ends_at || null;
  if (body.price_usd !== undefined) patch.price_usd = numOrNull(body.price_usd);
  if (body.external_usd_url !== undefined)
    patch.external_usd_url = body.external_usd_url?.trim() || null;
  if (body.sort_order != null) patch.sort_order = Number(body.sort_order);
  if (body.active != null) patch.active = Boolean(body.active);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("ebooks")
    .update(patch)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  revalidateTag("published-ebooks");
  return NextResponse.json(data);
}

export async function DELETE(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("ebooks").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  revalidateTag("published-ebooks");
  return NextResponse.json({ ok: true });
}