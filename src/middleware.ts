import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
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

   // If user has a token, check onboarding status (except for onboarding routes)
   const isOnboardingRoute = request.nextUrl.pathname.startsWith('/onboard');

   if (!isOnboardingRoute && token) {
      try {
         // Get team context if available
         const activeTeamId = request.cookies.get('activeTeamId')?.value;

         const headers: Record<string, string> = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
         };

         // Add team context header if available
         if (activeTeamId && activeTeamId !== '') {
            headers['ActiveTeamId'] = activeTeamId;
         }

         // Check onboarding status
         const onboardingResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/onboarding/simple`, {
            headers,
            cache: 'no-store',
         });

         if (onboardingResponse.ok) {
            const onboardingData = await onboardingResponse.json();

            // Only redirect to onboarding if:
            // 1. Onboarding is not completed, AND
            // 2. Onboarding is required (i.e., this is a new user)
            const isCompleted = onboardingData?.data?.status === 'completed' || onboardingData?.data?.currentStep === 'completed';
            const isRequired = onboardingData?.data?.metaData?.onboardingRequired === true;

            if (!isCompleted && isRequired) {
               return NextResponse.redirect(new URL('/onboard', request.url));
            }
         }
         // If we can't check onboarding status, let the user continue (fail gracefully)
      } catch (error) {
         // If onboarding check fails, let the user continue to avoid blocking access
         console.error('Onboarding check failed:', error);
      }
   }

   // If there's a token, allow access to all non-auth routes
   return NextResponse.next();
}

export const config = {
   matcher: [
      "/((?!api|_next/static|_next/image|images|videos|favicon.ico|sign-up|sign-in\\?.*|verify$|forgot-password|reset-password|privacy|terms|about|legal|contact|solutions|faq|terms-compliance|checkout|lifetime|signin-with-link|s/|p/|\\.well-known/).*)",
   ],
};
