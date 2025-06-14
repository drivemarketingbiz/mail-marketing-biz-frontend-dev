import { FooterElementConfig } from '@/interfaces/leads-page';

const footerElementDefaultConfig: FooterElementConfig = {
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
};

export default footerElementDefaultConfig;
