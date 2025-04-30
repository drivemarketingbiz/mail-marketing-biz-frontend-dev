import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
   const token = request.cookies.get('authToken')?.value;
   const isAuthRoute = request.nextUrl.pathname === '/sign-in' || request.nextUrl.pathname === '/sign-up' || request.nextUrl.pathname === '/verify' || request.nextUrl.pathname === '/forgot-password' || request.nextUrl.pathname === '/reset-password' || request.nextUrl.pathname === '/';

   if (isAuthRoute) {
      if (token) {
         // Redirect to conversations instead of dashboard if there's a token on the auth route
         return NextResponse.redirect(new URL('/conversations', request.url));
      }
      return NextResponse.next();
   }

   if (!token) {
      // Save the original URL to redirect back after login
      const url = new URL('/sign-in', request.url);

      // Preserve the original URL to redirect back after login
      if (request.nextUrl.pathname.startsWith('/accept-invite')) {
         url.searchParams.set('originalUrl', request.url);
      }

      // Redirect to the sign-in page if there's no token
      return NextResponse.redirect(url);
   }

   // If there's a token, allow access to all non-auth routes
   return NextResponse.next();
}

export const config = {
   matcher: [
      "/((?!api|_next/static|_next/image|images|videos|favicon.ico|sign-up|sign-in\\?.*|verify$|forgot-password|reset-password|privacy|terms|about|legal|contact|solutions|faq|terms-compliance|checkout|lifetime|signin-with-link|s/|\\.well-known/|auth/sso).*)",
   ],
};
