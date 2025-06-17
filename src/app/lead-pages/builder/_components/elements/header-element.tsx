import { HeaderElementConfig } from '@/interfaces/leads-page';
import { Building2 } from 'lucide-react';
import Image from 'next/image';

interface Props {
  config: HeaderElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const HeaderElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const logoSrc = config.logo.logoFile ?? config.logo.logoUrl;
  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-6 px-3',
          logo: 'mb-6',
          logoText: 'text-sm font-bold truncate max-w-[120px]',
          logoIcon: 'w-4 h-4',
          logoIconPadding: 'p-1',
          title: 'text-lg font-bold leading-tight mb-3 px-1 hyphens-auto',
          subtitle: 'text-sm leading-relaxed px-1 hyphens-auto',
        };
      case 'tablet':
        return {
          container: 'py-10 px-4',
          logo: 'mb-6',
          logoText: 'text-lg font-bold truncate max-w-[200px]',
          logoIcon: 'w-6 h-6',
          logoIconPadding: 'p-1.5',
          title: 'text-2xl font-bold leading-tight mb-4 px-2 hyphens-auto',
          subtitle: 'text-base leading-relaxed px-2 hyphens-auto',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          logo: 'mb-6',
          logoText: 'text-xl font-bold truncate max-w-[300px]',
          logoIcon: 'w-8 h-8',
          logoIconPadding: 'p-2',
          title: 'text-4xl md:text-6xl font-bold leading-tight mb-6 px-4 hyphens-auto',
          subtitle: 'text-xl md:text-2xl leading-relaxed px-4 hyphens-auto',
        };
    }
  };

  const styles = getResponsiveStyles();

  return (
    <div className={`relative ${styles.container} text-center bg-card border-b`}>
      <div className="max-w-4xl mx-auto">
        {config.showLogo && (
          <div className={`flex justify-center ${styles.logo}`}>
            {logoSrc ? (
              <div className="flex justify-center flex-row items-center gap-2 text-foreground">
                <Image
                  src={logoSrc}
                  alt="Logo"
                  width={100}
                  height={100}
                  className="h-6 md:h-8 lg:h-12 w-auto"
                />
                <div className={`${styles.logoText} break-words`}>{config.logo.logoText}</div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-foreground">
                <div className={`${styles.logoIconPadding} bg-primary/10 rounded-lg`}>
                  <Building2 className={`${styles.logoIcon} text-primary`} />
                </div>
                <span className={`${styles.logoText} break-words`}>{config.logo.logoText}</span>
              </div>
            )}
          </div>
        )}

        <h1 className={`${styles.title} text-foreground break-words`}>{config.title}</h1>

        {config.subtitle && (
          <p className={`${styles.subtitle} text-muted-foreground max-w-3xl mx-auto break-words`}>
            {config.subtitle}
          </p>
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
    </div>
  );
};

export default HeaderElement;
