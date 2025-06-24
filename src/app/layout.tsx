import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeProvider as CustomThemeProvider } from '@/contexts/theme-context';
import './globals.css';
import { siteConfig } from '@/config/site';
import ReactQueryProvider from '@/providers/ReactQueryProvider';
import { Toaster } from '@/components/ui/toaster';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { WebSocketProvider } from '@/providers/websocketProvider';
import { NotificationsProvider } from '@/providers/notificationsProvider';
import { UserProvider } from '@/providers/userProvider';
import { PermissionProvider } from '@/providers/permissionProvider';
import ServerThemeStyles from '@/components/server-theme-styles';

import ogImage from './opengraph-image.png';
import twitterOgImage from './twitter-opengraph-image.png';

const font = Outfit({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  keywords: [],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: ogImage.src,
        width: ogImage.width,
        height: ogImage.height,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.name,
    description: siteConfig.description,
    images: [
      {
        url: twitterOgImage.src,
        width: twitterOgImage.width,
        height: twitterOgImage.height,
      },
    ],
    creator: '@salmandotweb',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: `/site.webmanifest`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <ServerThemeStyles />
      </head>
      <body className={`${font.className} overflow-y-hidden`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <ReactQueryProvider>
            <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
              <WebSocketProvider>
                <NotificationsProvider>
                  <UserProvider>
                    <PermissionProvider>
                      <CustomThemeProvider>
                        {children}
                        <Toaster />
                      </CustomThemeProvider>
                    </PermissionProvider>
                  </UserProvider>
                </NotificationsProvider>
              </WebSocketProvider>
            </GoogleOAuthProvider>
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
