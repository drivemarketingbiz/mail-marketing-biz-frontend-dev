'use client';

import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { Outfit } from 'next/font/google';
import { useApiQuery, useApiMutation } from '@/hooks/useApi';
import { LeadsPageElement } from '@/interfaces/leads-page';
import LeadPageBuilderElementPreview from '@/app/lead-pages/builder/_components/lead-page-builder-element-preview';
import { Response } from '@/interfaces/response';
import { LeadPagePreviewProvider } from '@/app/lead-pages/builder/_components/context/lead-page-preview-context';

const font = Outfit({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
});

interface LeadPage {
  id: string;
  title: string;
  slug: string;
  description?: string;
  elements: LeadsPageElement[];
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  settings?: {
    favicon?: string;
    analytics?: {
      googleAnalytics?: string;
      facebookPixel?: string;
    };
  };
  theme?: {
    primaryColor: string;
    fontFamily: string;
  };
  status: 'draft' | 'published';
}

export default function PublishedLeadPage() {
  const params = useParams();
  const slug = params.slug as string;

  const {
    data: leadPage,
    isLoading,
    error,
  } = useApiQuery<Response<LeadPage>>(['published-lead-page', slug], `/lead-pages/public/${slug}`, {
    retry: false,
  });

  const leadPageData = leadPage?.data || null;

  const { mutate: recordView } = useApiMutation<void, {}>(
    leadPageData ? `/lead-pages/${leadPageData.id}/view` : '',
    'POST',
    {
      onError: (error) => {
        console.error('Failed to record page view:', error);
      },
    },
  );

  useEffect(() => {
    if (leadPageData) {
      recordView({ params: {}, body: {} });
    }
  }, [leadPageData, recordView]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !leadPageData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h1>
          <p className="text-gray-600 mb-8">
            The page you're looking for doesn't exist or has been unpublished.
          </p>
        </div>
      </div>
    );
  }

  return (
    <LeadPagePreviewProvider>
      <div className={`min-h-screen bg-white ${font.className}`}>
        <head>
          <title>{leadPageData.seo?.title || leadPageData.title}</title>
          <meta name="description" content={leadPageData.seo?.description || leadPageData.description} />
          {leadPageData.seo?.keywords && (
            <meta name="keywords" content={leadPageData.seo.keywords.join(', ')} />
          )}
          {leadPageData.settings?.favicon && <link rel="icon" href={leadPageData.settings.favicon} />}
        </head>

        {leadPageData.settings?.analytics?.googleAnalytics && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${leadPageData.settings.analytics.googleAnalytics}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${leadPageData.settings.analytics.googleAnalytics}');
              `,
              }}
            />
          </>
        )}

        {leadPageData.settings?.analytics?.facebookPixel && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${leadPageData.settings.analytics.facebookPixel}');
              fbq('track', 'PageView');
            `,
            }}
          />
        )}

        <style jsx>{`
          :root {
            --primary-color: ${leadPageData.theme?.primaryColor || '#3b82f6'};
          }
        `}</style>

        <div className="w-full max-w-none">
          {leadPageData.elements.map((element) => (
            <div key={element.id} className="w-full">
              <LeadPageBuilderElementPreview element={element} isPreview={false} selectedDevice="desktop" />
            </div>
          ))}
        </div>
      </div>
    </LeadPagePreviewProvider>
  );
}
