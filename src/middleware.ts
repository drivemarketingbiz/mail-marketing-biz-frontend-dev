import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
   const token = request.cookies.get('authToken')?.value;
   const isAuthRoute = request.nextUrl.pathname.startsWith('/auth/');
   const isLandingPage = request.nextUrl.pathname === '/';

   // Allow access to auth routes and landing page without a token
   if (isAuthRoute || isLandingPage) {
      return NextResponse.next();
   }

   // Redirect to login if there's no token and it's not an auth route or landing page
   if (!token) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
   }

   // If there's a token, allow access to all non-auth routes
   return NextResponse.next();
}

export const config = {
   matcher: [
      /*
       * Match all request paths except for the ones starting with:
       * - api (API routes)
       * - _next/static (static files)
       * - _next/image (image optimization files)
       * - favicon.ico (favicon file)
       */
      '/((?!api|_next/static|_next/image|favicon.ico).*)',
   ],
};