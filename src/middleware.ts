import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const REDIRECT_URL = "/dashboard";

export function middleware(request: NextRequest) {
   // const token = request.cookies.get('authToken')?.value;
   // const isAuthRoute = request.nextUrl.pathname.startsWith('/auth/');
   // const isLandingPage = request.nextUrl.pathname === '/';

   // if (isLandingPage) {
   //    return NextResponse.next();
   // }

   // if (!token && !isAuthRoute) {
   //    // Redirect to signin page only if not already on an auth route
   //    return NextResponse.redirect(new URL('/auth/signin', request.url));
   // }

   // if (token && isAuthRoute) {
   //    return NextResponse.redirect(new URL(REDIRECT_URL, request.url));
   // }

   // If there's a token, allow access to all non-auth routes
   return NextResponse.next();
}

export const config = {
   matcher: ['/((?!api|_next/static|_next/image|images|videos|terms-and-conditions|privacy-policy|favicon.ico).*)']
}