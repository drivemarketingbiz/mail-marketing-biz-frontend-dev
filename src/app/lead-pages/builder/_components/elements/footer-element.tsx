import { FooterElementConfig } from '@/interfaces/leads-page';
import { Building2, ExternalLink } from 'lucide-react';
import defaultConfigMap from './default-config-map';

interface Props {
  config: FooterElementConfig;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const FooterElement: React.FC<Props> = ({ config, isPreview = false, selectedDevice = 'desktop' }) => {
  const getResponsiveStyles = () => {
    switch (selectedDevice) {
      case 'mobile':
        return {
          container: 'py-8 px-3',
          maxWidth: 'max-w-full',
          grid: 'grid-cols-1 gap-6 mb-6',
          companySection: 'text-center',
          logo: 'p-1.5 rounded-lg',
          logoIcon: 'w-5 h-5',
          logoIconPadding: 'p-1',
          logoText: 'text-lg font-bold',
          companyDescription: 'text-sm leading-relaxed max-w-sm mx-auto',
          linkSection: 'text-center',
          linkTitle: 'font-semibold mb-3 text-base',
          linkList: 'space-y-2',
          linkItem: '',
          contactSection: 'text-center',
          contactTitle: 'font-semibold mb-3 text-base',
          contactInfo: 'space-y-2 text-sm',
          footer: 'pt-6',
          footerContent: 'flex-col gap-3',
          copyright: 'text-xs text-center',
          links: 'flex items-center justify-center gap-4 text-xs',
          security: 'mt-6 pt-4',
          securityText: 'text-xs',
        };
      case 'tablet':
        return {
          container: 'py-10 px-4',
          maxWidth: 'max-w-4xl',
          grid: 'grid-cols-1 md:grid-cols-3 gap-8 mb-8',
          companySection: 'md:col-span-2',
          logo: 'p-2 rounded-lg',
          logoIcon: 'w-6 h-6',
          logoIconPadding: 'p-1.5',
          logoText: 'text-xl font-bold',
          companyDescription: 'text-sm leading-relaxed max-w-md',
          linkSection: '',
          linkTitle: 'font-semibold mb-4 text-base',
          linkList: 'space-y-2',
          linkItem: '',
          contactSection: '',
          contactTitle: 'font-semibold mb-4 text-base',
          contactInfo: 'space-y-2 text-sm',
          footer: 'pt-6',
          footerContent: 'flex-col md:flex-row justify-between items-center gap-4',
          copyright: 'text-sm',
          links: 'flex items-center gap-6 text-sm',
          security: 'mt-6 pt-4',
          securityText: 'text-xs',
        };
      case 'desktop':
      default:
        return {
          container: 'py-12 px-6',
          maxWidth: 'max-w-6xl',
          grid: 'grid-cols-1 md:grid-cols-4 gap-8 mb-8',
          companySection: 'md:col-span-2',
          logo: 'p-2 rounded-lg',
          logoIcon: 'w-6 h-6',
          logoIconPadding: 'p-2',
          logoText: 'text-xl font-bold',
          companyDescription: 'leading-relaxed max-w-md',
          linkSection: '',
          linkTitle: 'font-semibold mb-4 text-lg',
          linkList: 'space-y-3',
          linkItem: '',
          contactSection: '',
          contactTitle: 'font-semibold mb-4 text-lg',
          contactInfo: 'space-y-3',
          footer: 'pt-8',
          footerContent: 'flex-col md:flex-row justify-between items-center gap-4',
          copyright: 'text-sm',
          links: 'flex items-center gap-6 text-sm',
          security: 'mt-8 pt-6',
          securityText: 'text-xs',
        };
    }
  };

  const styles = getResponsiveStyles();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={`border-t bg-card ${styles.container}`}>
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`grid ${styles.grid}`}>
          <div className={styles.companySection}>
            {config.showLogo && (
              <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
                {config.logoSrc ? (
                  <img src={config.logoSrc} alt="Logo" className={`${styles.logo} w-auto max-w-48`} />
                ) : (
                  <div className="flex items-center gap-2 text-foreground">
                    <div className={`${styles.logoIconPadding} bg-primary/10 rounded-lg`}>
                      <Building2 className={`${styles.logoIcon} text-primary`} />
                    </div>
                    <span className={styles.logoText}>Your Logo</span>
                  </div>
                )}
              </div>
            )}
            <p className={`text-muted-foreground ${styles.companyDescription}`}>
              {config.companyDescriptionText}
            </p>
          </div>

          <div className={styles.linkSection}>
            <h3 className={`${styles.linkTitle} text-foreground`}>Quick Links</h3>
            <ul className={styles.linkList}>
              {config.links?.map((link, index) => (
                <li key={index} className={styles.linkItem}>
                  <a
                    href={link.url}
                    className="text-muted-foreground hover:text-foreground transition-colors duration-200 flex items-center gap-2 group"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.contactSection}>
            <h3 className={`${styles.contactTitle} text-foreground`}>Contact Info</h3>
            <div className={`${styles.contactInfo} text-muted-foreground`}>
              <div>
                <span className="font-medium text-foreground">{config.email?.label}: </span>
                <a href="mailto:hello@company.com" className="hover:text-foreground transition-colors">
                  {config.email?.emailAddress}
                </a>
              </div>
              <div>
                <span className="font-medium text-foreground">{config.phone?.label} </span>
                <a
                  href={`tel:${config.phone?.phoneNumber}`}
                  className="hover:text-foreground transition-colors"
                >
                  {config.phone?.phoneNumber}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className={`border-t ${styles.footer}`}>
          <div className={`${styles.footerContent}`}>
            <div className={`text-muted-foreground ${styles.copyright}`}>
              © {currentYear} {config.companyName}. All rights reserved.
            </div>

            <div className={styles.links}>
              {config.showPrivacy && (
                <a
                  href={config.privacyUrl || '/privacy'}
                  className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  Privacy Policy
                </a>
              )}
              {config.showTerms && (
                <a
                  href={config.termsUrl || '/terms'}
                  className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  Terms of Service
                </a>
              )}
              <a
                href={config.cookiePolicyUrl}
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                Cookie Policy
              </a>
            </div>
          </div>
        </div>

        <div className={`text-center ${styles.security} border-t`}>
          <p className={`text-muted-foreground ${styles.securityText}`}>
            This website is protected by industry-standard security measures. Your data is encrypted and
            secure.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterElement;
