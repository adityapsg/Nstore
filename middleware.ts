import { NextResponse, type NextRequest } from "next/server";

export const config = { matcher: ["/admin/:path*"] };

// Edge middleware: HTTP basic auth in front of everything under /admin.
export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse("Admin is disabled. Set ADMIN_PASSWORD in .env.", { status: 503 });

  const header = req.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    const i = decoded.indexOf(":");
    if (decoded.slice(0, i) === (process.env.ADMIN_USER ?? "admin") && decoded.slice(i + 1) === password) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="NStore admin"' } });
}
