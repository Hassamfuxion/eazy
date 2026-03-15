
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "./lib/auth";
import { getUserSession } from "./lib/session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin routes protection
  if (pathname.startsWith('/admin')) {
    const isAuthenticated = await getSession();
    if (pathname !== '/admin' && !isAuthenticated) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    if (pathname === '/admin' && isAuthenticated) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  // User panel routes protection
  if (pathname.startsWith('/user-panel')) {
    const userSession = await getUserSession();
    if (!userSession) {
      return NextResponse.redirect(new URL('/user-login', request.url));
    }
  }
  
  // If user is logged in, redirect from /user-login to panel
  if (pathname === '/user-login') {
     const userSession = await getUserSession();
     if(userSession) {
        return NextResponse.redirect(new URL('/user-panel', request.url));
     }
  }


  return NextResponse.next();
}

// Apply middleware to all relevant paths
export const config = {
  matcher: ['/admin/:path*', '/user-panel/:path*', '/user-login'],
};
