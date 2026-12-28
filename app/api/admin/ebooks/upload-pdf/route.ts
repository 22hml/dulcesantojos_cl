import { NextResponse } from "next/server";
import { isAdminSession } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: Request) {
  if (!isAdminSession()) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const ebookId = Number(formData.get("ebookId"));

  if (!file) {
    return NextResponse.json({ error: "No hay archivo" }, { status: 400 });
  }
  if (!ebookId) {
    return NextResponse.json({ error: "ebookId requerido" }, { status: 400 });
  }

  const mime = file.type || "application/pdf";
  if (!mime.includes("pdf")) {
    return NextResponse.json(
      { error: "Solo se permiten archivos PDF" },
      { status: 400 }
    );
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 80);
  const path = `ebook-${ebookId}/${Date.now()}-${safeName || "libro.pdf"}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from("ebooks-private")
    .upload(path, buffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (error) {
    return NextResponse.json(
      {
        error:
          error.message +
          ". Crea el bucket privado 'ebooks-private' (ver migración SQL).",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    path,
    filename: file.name,
    size: file.size,
  });
}