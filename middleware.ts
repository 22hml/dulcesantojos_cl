import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const enabled =
    process.env.NEXT_PUBLIC_EXPERIENCIA_WOW?.trim().toLowerCase() === "true" ||
    process.env.NEXT_PUBLIC_EXPERIENCIA_WOW === "1";

  if (!enabled && req.nextUrl.pathname.startsWith("/experiencia-wow")) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if (!enabled && req.nextUrl.pathname.startsWith("/api/experiencia")) {
    return new NextResponse(JSON.stringify({ error: "No disponible" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/experiencia-wow/:path*", "/api/experiencia/:path*"],
};