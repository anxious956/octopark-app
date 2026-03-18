import { NextResponse, type NextRequest } from "next/server";

const publicPaths = ["/", "/login", "/register", "/forgot-password", "/reset-password"];

const driverPaths = ["/map", "/search", "/history", "/profile", "/notifications", "/payments", "/reserve", "/active"];
const operatorPaths = ["/dashboard", "/lots", "/analytics", "/reservations", "/settings", "/pricing"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths, API routes, and static assets
  if (
    publicPaths.some((p) => pathname === p) ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/icons/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check auth cookie from Supabase or persisted auth state
  // Since auth is managed client-side via Zustand persist, we check the cookie
  const authCookie = request.cookies.get("octopark-auth");
  let isAuthenticated = false;
  let userRole: string | null = null;

  if (authCookie?.value) {
    try {
      const decoded = decodeURIComponent(authCookie.value);
      const parsed = JSON.parse(decoded);
      isAuthenticated = parsed?.state?.isAuthenticated === true;
      userRole = parsed?.state?.user?.role ?? null;
    } catch {
      // Invalid cookie — treat as unauthenticated
    }
  }

  // If not authenticated via cookie, check Supabase auth token
  const supabaseAuth = request.cookies.get("sb-access-token") ??
    request.cookies.get("sb-refresh-token");

  if (supabaseAuth) {
    isAuthenticated = true;
  }

  // Protected routes — redirect to login if not authenticated
  const isProtected = driverPaths.some((p) => pathname.startsWith(p)) ||
    operatorPaths.some((p) => pathname.startsWith(p));

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role-based route protection
  if (isAuthenticated && userRole) {
    const isDriverRoute = driverPaths.some((p) => pathname.startsWith(p));
    const isOperatorRoute = operatorPaths.some((p) => pathname.startsWith(p));

    if (isDriverRoute && userRole === "operator") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (isOperatorRoute && userRole === "driver") {
      return NextResponse.redirect(new URL("/map", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons|manifest.json).*)"],
};
