import { FooterElementConfig } from '@/interfaces/leads-page';
import { Building2, ExternalLink } from 'lucide-react';

interface Props {
  config?: FooterElementConfig;
  isPreview?: boolean;
}

const FooterElement: React.FC<Props> = ({
  config = {
    companyName: 'Your Company',
    showTerms: true,
    showPrivacy: true,
    termsUrl: '/terms',
    privacyUrl: '/privacy',
    links: [
      { label: 'About Us', url: '/about' },
      { label: 'Services', url: '/services' },
      { label: 'Contact', url: '/contact' },
      { label: 'Support', url: '/support' },
    ],
  },
  isPreview = false,
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-muted/40 border-t py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-primary rounded-lg">
                <Building2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">{config.companyName}</span>
            </div>
            <p className="text-muted-foreground leading-relaxed max-w-md">
              Transforming businesses through innovative solutions and exceptional service. Join thousands of
              satisfied customers who trust us to deliver results.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-lg text-foreground">Quick Links</h3>
            <ul className="space-y-3">
              {config.links?.map((link, index) => (
                <li key={index}>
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

          <div>
            <h3 className="font-semibold mb-4 text-lg text-foreground">Contact Info</h3>
            <div className="space-y-3 text-muted-foreground">
              <div>
                <p className="font-medium text-foreground">Email</p>
                <a href="mailto:hello@company.com" className="hover:text-foreground transition-colors">
                  hello@company.com
                </a>
              </div>
              <div>
                <p className="font-medium text-foreground">Phone</p>
                <a href="tel:+1234567890" className="hover:text-foreground transition-colors">
                  (123) 456-7890
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-muted-foreground text-sm">
              © {currentYear} {config.companyName}. All rights reserved.
            </div>

            <div className="flex items-center gap-6 text-sm">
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
                href="/cookies"
                className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                Cookie Policy
              </a>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 pt-6 border-t">
          <p className="text-muted-foreground text-xs">
            This website is protected by industry-standard security measures. Your data is encrypted and
            secure.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default FooterElement;
