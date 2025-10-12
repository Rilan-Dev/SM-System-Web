// /middleware.ts
import { NextResponse, NextRequest } from "next/server";
import { verifyJwt } from "./lib/auth";
import { isRouteAllowed } from "./lib/permissions";

export const config = {
  matcher: ["/admin/:path*", "/principal/:path*"],
};

export async function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const token = req.cookies.get("access_token")?.value;

  console.log("Middleware running for:", url.pathname);
  console.log("Middleware Token for:", token);

  if (!token) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const user = await verifyJwt(token);
  if (!user) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const pathname = url.pathname;
  const role = user.role;

  // Hard stop if trying to access the other role's root
  if (pathname.startsWith("/admin") && role !== "admin") {
    url.pathname = `/${role}`;
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/principal") && role !== "principal") {
    url.pathname = `/${role}`;
    return NextResponse.redirect(url);
  }

  // Check fine-grained permissions for this role
  if (!isRouteAllowed(pathname, role)) {
    url.pathname = `/${role}`;
    return NextResponse.redirect(url);
  }

  // All good
  return NextResponse.next();
}
