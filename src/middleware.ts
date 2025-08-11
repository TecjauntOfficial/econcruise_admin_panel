import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  console.log("Token in Middleware",token);
  
  const isAuthRoute = request.nextUrl.pathname.startsWith("/auth/login");

  if (!token && !isAuthRoute) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (token && isAuthRoute) {
    return NextResponse.redirect(new URL("/siteAdmin/userManagment/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/siteAdmin/:path*","/siteAdmin/userManagment/:path*", "/siteAdmin/:path*",  "/siteAdmin/loanManagment/" , "/siteAdmin/platformEarning/" ,"/auth/login"],
};
