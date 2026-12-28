import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

export async function GET() {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const [sectionRes, itemsRes, productsRes, ebooksRes] = await Promise.all([
    supabase.from("home_featured_section").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("home_featured_items")
      .select("*")
      .order("sort_order")
      .order("id"),
    supabase
      .from("products")
      .select("id,name,active,mode")
      .eq("active", true)
      .order("name"),
    supabase.from("ebooks").select("id,title,active").order("title"),
  ]);

  if (sectionRes.error) {
    return NextResponse.json({ error: sectionRes.error.message }, { status: 500 });
  }

  return NextResponse.json({
    section: sectionRes.data,
    items: itemsRes.data ?? [],
    products: productsRes.data ?? [],
    ebooks: ebooksRes.data ?? [],
    itemsError: itemsRes.error?.message,
  });
}

export async function PATCH(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const supabase = createAdminClient();

  if (body.section) {
    const s = body.section;
    const { error } = await supabase
      .from("home_featured_section")
      .upsert({
        id: 1,
        enabled: Boolean(s.enabled),
        badge: s.badge?.trim() || null,
        title: String(s.title || "Destacados").trim(),
        subtitle: s.subtitle?.trim() || null,
        show_image: s.show_image !== false,
        show_description: s.show_description !== false,
        show_price: s.show_price !== false,
        show_badge: s.show_badge !== false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (body.item?.id) {
    const patch: Record<string, unknown> = {};
    if (body.item.sort_order != null) patch.sort_order = Number(body.item.sort_order);
    if (body.item.item_badge !== undefined) {
      patch.item_badge = body.item.item_badge?.trim() || null;
    }
    const { error } = await supabase
      .from("home_featured_items")
      .update(patch)
      .eq("id", Number(body.item.id));
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  revalidateTag("home-featured");
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json();
  const itemType = body.item_type as "product" | "ebook";
  if (itemType !== "product" && itemType !== "ebook") {
    return NextResponse.json({ error: "Tipo inválido" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const maxSort =
    (await supabase
      .from("home_featured_items")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle()).data?.sort_order ?? 0;

  const row = {
    item_type: itemType,
    product_id: itemType === "product" ? Number(body.product_id) : null,
    ebook_id: itemType === "ebook" ? Number(body.ebook_id) : null,
    sort_order: Number(body.sort_order) || maxSort + 1,
    item_badge: body.item_badge?.trim() || null,
  };

  if (itemType === "product" && !row.product_id) {
    return NextResponse.json({ error: "product_id requerido" }, { status: 400 });
  }
  if (itemType === "ebook" && !row.ebook_id) {
    return NextResponse.json({ error: "ebook_id requerido" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("home_featured_items")
    .insert(row)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("home-featured");
  return NextResponse.json(data);
}

export async function DELETE(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "id requerido" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("home_featured_items")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidateTag("home-featured");
  return NextResponse.json({ ok: true });
}