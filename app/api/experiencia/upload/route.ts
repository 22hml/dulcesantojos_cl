import { NextResponse } from "next/server";
import { isExperienciaWowEnabled } from "@/lib/experiencia-flag";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  if (!isExperienciaWowEnabled()) {
    return NextResponse.json({ error: "No disponible" }, { status: 404 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const kind = (formData.get("kind") as string) || "pedidos";
  if (!file || !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Imagen inválida" }, { status: 400 });
  }

  const ext = file.name.split(".").pop() || "jpg";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const path = `${kind}/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from("products")
    .upload(path, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data } = supabase.storage.from("products").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, path });
}