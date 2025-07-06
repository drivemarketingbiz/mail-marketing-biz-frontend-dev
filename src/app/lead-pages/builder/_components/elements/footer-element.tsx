import { FooterElementConfig } from '@/interfaces/leads-page';
import { Building2, ExternalLink } from 'lucide-react';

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

  return (
    <footer
      className={`border-t ${styles.container}`}
      style={{
        backgroundColor: 'var(--secondary-color, #1e40af)10',
        borderColor: 'var(--primary-color, #3b82f6)20',
      }}
    >
      <div className={`${styles.maxWidth} mx-auto`}>
        <div className={`grid ${styles.grid}`}>
          <div className={styles.companySection}>
            {config.showLogo && (
              <div className="flex items-center gap-3 mb-4 justify-center md:justify-start">
                {config.logoFile || config.logoSrc ? (
                  <img
                    src={config.logoFile || config.logoSrc}
                    alt="Logo"
                    className={`${styles.logo} w-auto max-w-48`}
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <div
                      className={`${styles.logoIconPadding} rounded-lg`}
                      style={{ backgroundColor: 'var(--primary-color, #3b82f6)20' }}
                    >
                      <Building2
                        className={styles.logoIcon}
                        style={{ color: 'var(--primary-color, #3b82f6)' }}
                      />
                    </div>
                    <span className={styles.logoText} style={{ color: 'var(--text-color, #1f2937)' }}>
                      Your Logo
                    </span>
                  </div>
                )}
              </div>
            )}
            <p
              className={`${styles.companyDescription} opacity-80`}
              style={{ color: 'var(--text-color, #1f2937)' }}
            >
              {config.companyDescriptionText}
            </p>
          </div>

          <div className={styles.linkSection}>
            <h3 className={styles.linkTitle} style={{ color: 'var(--primary-color, #3b82f6)' }}>
              Quick Links
            </h3>
            <ul className={styles.linkList}>
              {config.links?.map((link, index) => (
                <li key={index} className={styles.linkItem}>
                  <a
                    href={link.url}
                    className="transition-colors duration-200 flex items-center gap-2 group opacity-80"
                    style={{ color: 'var(--text-color, #1f2937)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                      e.currentTarget.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                      e.currentTarget.style.opacity = '0.8';
                    }}
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.contactSection}>
            <h3 className={styles.contactTitle} style={{ color: 'var(--primary-color, #3b82f6)' }}>
              Contact Info
            </h3>
            <div className={styles.contactInfo}>
              <div>
                <span className="font-medium" style={{ color: 'var(--text-color, #1f2937)' }}>
                  {config.email?.label}:
                </span>
                <a
                  href="mailto:hello@company.com"
                  className="transition-colors opacity-80"
                  style={{ color: 'var(--text-color, #1f2937)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                    e.currentTarget.style.opacity = '0.8';
                  }}
                >
                  {config.email?.emailAddress}
                </a>
              </div>
              <div>
                <span className="font-medium" style={{ color: 'var(--text-color, #1f2937)' }}>
                  {config.phone?.label}
                </span>
                <a
                  href={`tel:${config.phone?.phoneNumber}`}
                  className="transition-colors opacity-80"
                  style={{ color: 'var(--text-color, #1f2937)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                    e.currentTarget.style.opacity = '0.8';
                  }}
                >
                  {config.phone?.phoneNumber}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`border-t ${styles.footer}`}
          style={{ borderColor: 'var(--primary-color, #3b82f6)20' }}
        >
          <div className={`${styles.footerContent}`}>
            <div className={`${styles.copyright} opacity-70`} style={{ color: 'var(--text-color, #1f2937)' }}>
              {config.copyrightText}
            </div>

            <div className={styles.links}>
              {config.showPrivacy && (
                <a
                  href={config.privacyUrl || '/privacy'}
                  className="transition-colors duration-200 opacity-80"
                  style={{ color: 'var(--text-color, #1f2937)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                    e.currentTarget.style.opacity = '0.8';
                  }}
                >
                  Privacy Policy
                </a>
              )}
              {config.showTerms && (
                <a
                  href={config.termsUrl || '/terms'}
                  className="transition-colors duration-200 opacity-80"
                  style={{ color: 'var(--text-color, #1f2937)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                    e.currentTarget.style.opacity = '0.8';
                  }}
                >
                  Terms of Service
                </a>
              )}
              {config.showCookiePolicy && (
                <a
                  href={config.cookiePolicyUrl}
                  className="transition-colors duration-200 opacity-80"
                  style={{ color: 'var(--text-color, #1f2937)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--primary-color, #3b82f6)';
                    e.currentTarget.style.opacity = '1';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-color, #1f2937)';
                    e.currentTarget.style.opacity = '0.8';
                  }}
                >
                  Cookie Policy
                </a>
              )}
            </div>
          </div>
        </div>

        <div
          className={`text-center ${styles.security} border-t`}
          style={{ borderColor: 'var(--primary-color, #3b82f6)20' }}
        >
          <p className={`${styles.securityText} opacity-60`} style={{ color: 'var(--text-color, #1f2937)' }}>
            {config.securityDisclaimerText}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterElement;
