'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Outfit } from 'next/font/google';
import { useApiQuery, useApiMutation } from '@/hooks/useApi';
import { LeadsPageElement } from '@/interfaces/leads-page';
import LeadPageBuilderElementPreview from '@/app/lead-pages/builder/_components/lead-page-builder-element-preview';
import { Response } from '@/interfaces/response';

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
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
  };
  status: 'draft' | 'published';
}

interface SubpageData {
  id: string;
  slug: string;
  pageName: string;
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
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
  };
  parentPage: {
    id: string;
    title: string;
    slug: string;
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
      secondaryColor: string;
      backgroundColor: string;
      textColor: string;
      fontFamily: string;
    };
  };
}

export default function PublishedLeadPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [isSubpage, setIsSubpage] = useState(false);
  const [pageNotFound, setPageNotFound] = useState(false);

  const {
    data: leadPage,
    isLoading: isLoadingMainPage,
    error: mainPageError,
  } = useApiQuery<Response<LeadPage>>(['published-lead-page', slug], `/lead-pages/public/${slug}`, {
    retry: false,
    enabled: !isSubpage,
  });

  const {
    data: subpageData,
    isLoading: isLoadingSubpage,
    error: subpageError,
  } = useApiQuery<Response<SubpageData>>(['published-subpage', slug], `/lead-pages/public/subpage/${slug}`, {
    retry: false,
    enabled: isSubpage,
  });

  useEffect(() => {
    if (mainPageError && !isSubpage) {
      setIsSubpage(true);
    }
  }, [mainPageError, isSubpage]);

  useEffect(() => {
    if (subpageError && isSubpage) {
      setPageNotFound(true);
    }
  }, [subpageError, isSubpage]);

  const leadPageData = leadPage?.data || null;
  const subpage = subpageData?.data || null;

  const currentPageData =
    isSubpage && subpage
      ? {
          id: subpage.id,
          title: subpage.pageName,
          slug: subpage.slug,
          description: subpage.description,
          elements: subpage.elements,
          seo: subpage.seo,
          settings: subpage.settings,
          theme: subpage.theme,
          status: 'published' as const,
        }
      : leadPageData;

  const viewTrackingId = isSubpage && subpage ? subpage.parentPage.id : currentPageData?.id;

  const { mutate: recordView } = useApiMutation<void, {}>(
    viewTrackingId ? `/lead-pages/${viewTrackingId}/view` : '',
    'POST',
    {
      onError: (error) => {
        console.error('Failed to record page view:', error);
      },
    },
  );

  useEffect(() => {
    if (viewTrackingId) {
      recordView({ params: {}, body: {} });
    }
  }, [viewTrackingId, recordView]);

  const isLoading = isLoadingMainPage || isLoadingSubpage;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (pageNotFound || !currentPageData) {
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
    <div
      className={`min-h-screen ${font.className}`}
      style={{
        backgroundColor: currentPageData.theme?.backgroundColor || '#ffffff',
        color: currentPageData.theme?.textColor || '#1f2937',
        // fontFamily: currentPageData.theme?.fontFamily || 'Inter, sans-serif',
      }}
    >
      <head>
        <title>{currentPageData.seo?.title || currentPageData.title}</title>
        <meta name="description" content={currentPageData.seo?.description || currentPageData.description} />
        {currentPageData.seo?.keywords && (
          <meta name="keywords" content={currentPageData.seo.keywords.join(', ')} />
        )}
        {currentPageData.settings?.favicon && <link rel="icon" href={currentPageData.settings.favicon} />}
      </head>

      {currentPageData.settings?.analytics?.googleAnalytics && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${currentPageData.settings.analytics.googleAnalytics}`}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${currentPageData.settings.analytics.googleAnalytics}');
              `,
            }}
          />
        </>
      )}

      {currentPageData.settings?.analytics?.facebookPixel && (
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
              fbq('init', '${currentPageData.settings.analytics.facebookPixel}');
              fbq('track', 'PageView');
            `,
          }}
        />
      )}

      <style jsx>{`
        :root {
          --primary-color: ${currentPageData.theme?.primaryColor || '#3b82f6'};
          --secondary-color: ${currentPageData.theme?.secondaryColor || '#1e40af'};
          --background-color: ${currentPageData.theme?.backgroundColor || '#ffffff'};
          --text-color: ${currentPageData.theme?.textColor || '#1f2937'};
          /* --font-family: ${currentPageData.theme?.fontFamily || 'Inter, sans-serif'}; */
        }
        body {
          background-color: var(--background-color);
          color: var(--text-color);
          /* font-family: var(--font-family); */
        }
      `}</style>

      <div className="w-full max-w-none">
        {currentPageData.elements.map((element) => (
          <div key={element.id} className="w-full">
            <LeadPageBuilderElementPreview
              element={element}
              isPreview={false}
              selectedDevice="desktop"
              theme={currentPageData.theme}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
