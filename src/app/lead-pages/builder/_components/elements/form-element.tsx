import { FormElementConfig } from '@/interfaces/leads-page';
import { Button } from '@/components/ui/button';
import { Mail, CircleCheckIcon, Loader2 } from 'lucide-react';
import defaultConfigMap from './default-config-map';
import { useApiQuery } from '@/hooks/useApi';
import { Response } from '@/interfaces/response';
import { FormResponse } from '@/interfaces/form';

interface Props {
  config: FormElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
  };
}

const FormElement: React.FC<Props> = ({
  config = defaultConfigMap['Form'],
  isPreview = false,
  selectedDevice = 'desktop',
  theme,
}) => {
  const { data: formData, isFetching: isLoadingForm } = useApiQuery<Response<FormResponse>>(
    ['form', config.formId || ''],
    `/forms/${config.formId || ''}`,
    {
      enabled: !!config.formId,
    },
  );
  const showThankYouContent = false;

  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          titleContainer: 'mb-6',
          title: 'text-xl font-bold mb-3',
          description: 'text-sm leading-relaxed',
          form: 'p-4 space-y-4',
          grid: 'grid-cols-1 gap-4',
          input: 'h-10 text-sm',
          button: 'h-10 text-base font-semibold',
          textarea: 'min-h-[80px]',
          compliance: 'text-xs',
        };
      case 'tablet':
        return {
          container: 'py-12 px-4',
          maxWidth: 'max-w-xl',
          titleContainer: 'mb-8',
          title: 'text-2xl font-bold mb-4',
          description: 'text-base leading-relaxed',
          form: 'p-6 space-y-5',
          grid: 'grid-cols-1 gap-5',
          input: 'h-11 text-sm',
          button: 'h-11 text-base font-semibold',
          textarea: 'min-h-[90px]',
          compliance: 'text-xs',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          maxWidth: 'max-w-2xl',
          titleContainer: 'mb-12',
          title: 'text-3xl md:text-4xl font-bold mb-4',
          description: 'text-lg leading-relaxed',
          form: 'p-8 space-y-6',
          grid: 'grid-cols-1 md:grid-cols-2 gap-6',
          input: 'h-12',
          button: 'h-12 text-lg font-semibold',
          textarea: 'min-h-[100px]',
          compliance: 'text-xs',
        };
    }
  };

  const buildIframeUrl = (publicId: string) => {
    const baseUrl = `${process.env.NEXT_PUBLIC_API_URL}/api/public/forms/render/${publicId}`;
    const params = new URLSearchParams({
      transparent: 'true',
    });

    if (theme?.primaryColor) {
      params.append('primaryColor', theme.primaryColor);
    }
    if (theme?.secondaryColor) {
      params.append('secondaryColor', theme.secondaryColor);
    }
    if (theme?.backgroundColor) {
      params.append('backgroundColor', theme.backgroundColor);
    }
    if (theme?.textColor) {
      params.append('textColor', theme.textColor);
    }

    return `${baseUrl}?${params.toString()}`;
  };

  const styles = getResponsiveStyles();
  const shouldRenderIframe = config.formId && formData?.data?.form;

  if (config.formId && isLoadingForm) {
    return (
      <div className={styles.container} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
        <div className={`${styles.maxWidth} mx-auto`}>
          {(config.title || config.description) && (
            <div className={`text-center ${styles.titleContainer}`}>
              {config.title && (
                <h2 className={styles.title} style={{ color: 'var(--primary-color, #3b82f6)' }}>
                  {config.title}
                </h2>
              )}
              {config.description && (
                <p
                  className={`${styles.description} opacity-80`}
                  style={{ color: 'var(--text-color, #1f2937)' }}
                >
                  {config.description}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--primary-color, #3b82f6)' }} />
          </div>
        </div>
      </div>
    );
  }

  if (shouldRenderIframe && formData?.data?.form.publicId) {
    return (
      <div className={styles.container} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
        <div className={`${styles.maxWidth} mx-auto`}>
          {(config.title || config.description) && (
            <div className={`text-center ${styles.titleContainer}`}>
              {config.title && (
                <h2 className={styles.title} style={{ color: 'var(--primary-color, #3b82f6)' }}>
                  {config.title}
                </h2>
              )}
              {config.description && (
                <p
                  className={`${styles.description} opacity-80`}
                  style={{ color: 'var(--text-color, #1f2937)' }}
                >
                  {config.description}
                </p>
              )}
            </div>
          )}

          <div className="rounded-2xl overflow-hidden bg-transparent">
            <iframe
              src={buildIframeUrl(formData.data.form.publicId)}
              className="w-full bg-transparent"
              style={{
                width: '100%',
                border: 'none',
                minHeight: selectedDevice === 'mobile' ? '600px' : '700px',
                overflow: 'hidden',
                background: 'transparent',
                colorScheme: 'normal',
              }}
              title={formData.data.form.name}
              loading="lazy"
              allow="fullscreen"
              allowTransparency={true}
            />
          </div>
        </div>
      </div>
    );
  }

  if (!config.formId) {
    return (
      <div className={`${styles.container}`} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
        <div className={`${styles.maxWidth} mx-auto`}>
          {(config.title || config.description) && (
            <div className={`text-center ${styles.titleContainer}`}>
              {config.title && (
                <h2 className={`${styles.title}`} style={{ color: 'var(--primary-color, #3b82f6)' }}>
                  {config.title}
                </h2>
              )}
              {config.description && (
                <p
                  className={`${styles.description}`}
                  style={{ color: 'var(--text-color, #1f2937)', opacity: 0.8 }}
                >
                  {config.description}
                </p>
              )}
            </div>
          )}

          <div
            className={`rounded-2xl shadow-sm border ${styles.form} flex flex-col items-center justify-center min-h-[300px]`}
            style={{
              backgroundColor: 'var(--background-color, #ffffff)',
              borderColor: 'var(--primary-color, #3b82f6)20',
            }}
          >
            <Mail
              className="h-12 w-12 mb-4"
              style={{ color: 'var(--primary-color, #3b82f6)', opacity: 0.6 }}
            />
            <h3
              className="text-lg font-medium mb-2"
              style={{ color: 'var(--text-color, #1f2937)', opacity: 0.8 }}
            >
              No Form Selected
            </h3>
            <p
              className="text-sm text-center max-w-sm"
              style={{ color: 'var(--text-color, #1f2937)', opacity: 0.6 }}
            >
              Please select a form from the form settings to display it here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (showThankYouContent) {
    return (
      <div className={styles.container} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
        <div
          className="flex min-h-[75dvh] flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8"
          style={{ backgroundColor: 'var(--background-color, #ffffff)' }}
        >
          <div className="mx-auto max-w-md text-center">
            <CircleCheckIcon
              className="mx-auto h-12 w-12"
              style={{ color: 'var(--primary-color, #3b82f6)' }}
            />
            <h1
              className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-color, #1f2937)' }}
            >
              {config.thankyouContent.title}
            </h1>
            <p className="mt-4 opacity-80" style={{ color: 'var(--text-color, #1f2937)' }}>
              {config.thankyouContent.description}
            </p>
            <div className="mt-6 flex justify-center">
              <Button
                style={{
                  backgroundColor: 'var(--primary-color, #3b82f6)',
                  borderColor: 'var(--primary-color, #3b82f6)',
                  color: '#ffffff',
                }}
              >
                {config.thankyouContent.buttonText}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container}`} style={{ backgroundColor: 'var(--background-color, #ffffff)' }}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className="text-center">
          <p style={{ color: 'var(--text-color, #1f2937)', opacity: 0.6 }}>Unable to load form</p>
        </div>
      </div>
    </div>
  );
};

export default FormElement;
