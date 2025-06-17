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
          logo: 'h-6 mb-4',
          logoText: 'text-sm font-bold ',
          logoIcon: 'w-4 h-4',
          logoIconPadding: 'p-1',
          title: 'text-lg font-bold leading-tight mb-3 px-1',
          subtitle: 'text-sm leading-relaxed px-1',
        };
      case 'tablet':
        return {
          container: 'py-10 px-4',
          logo: 'h-8 mb-6',
          logoText: 'text-lg font-bold',
          logoIcon: 'w-6 h-6',
          logoIconPadding: 'p-1.5',
          title: 'text-2xl font-bold leading-tight mb-4 px-2',
          subtitle: 'text-base leading-relaxed px-2',
        };
      case 'desktop':
      default:
        return {
          container: 'py-16 px-6',
          logo: 'h-12 mb-8',
          logoText: 'text-xl font-bold',
          logoIcon: 'w-8 h-8',
          logoIconPadding: 'p-2',
          title: 'text-4xl md:text-6xl font-bold leading-tight mb-6 px-4',
          subtitle: 'text-xl md:text-2xl leading-relaxed px-4',
        };
    }
  };

  const styles = getResponsiveStyles();

  return (
    <div className={`relative ${styles.container} text-center bg-card border-b`}>
      <div className="max-w-4xl mx-auto">
        {config.showLogo && (
          <div className="flex justify-center">
            {logoSrc ? (
              <div className="flex justify-center flex-row items-center gap-2 text-foreground">
                <Image
                  src={logoSrc}
                  alt="Logo"
                  width={100}
                  height={100}
                  className={`${styles.logo} w-auto`}
                />
                <div className={styles.logoText}>{config.logo.logoText}</div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-foreground">
                <div className={`${styles.logoIconPadding} bg-primary/10 rounded-lg`}>
                  <Building2 className={`${styles.logoIcon} text-primary`} />
                </div>
                <span className={styles.logoText}>{config.logo.logoText}</span>
              </div>
            )}
          </div>
        )}

        <h1 className={`${styles.title} text-foreground`}>{config.title}</h1>

        {config.subtitle && (
          <p className={`${styles.subtitle} text-muted-foreground max-w-3xl mx-auto`}>{config.subtitle}</p>
        )}
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
    </div>
  );
};

export default HeaderElement;
