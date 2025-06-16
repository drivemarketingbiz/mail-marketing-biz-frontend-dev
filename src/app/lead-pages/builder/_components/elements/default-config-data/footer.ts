import { FooterElementConfig } from '@/interfaces/leads-page';

const footerElementDefaultConfig: FooterElementConfig = {
  companyName: 'Your Company',
  showTerms: true,
  showPrivacy: true,
  showCookiePolicy: true,
  termsUrl: '/terms',
  privacyUrl: '/privacy',
  cookiePolicyUrl: '/cookie-policy',
  links: [
    { label: 'About Us', url: '/about' },
    { label: 'Services', url: '/services' },
    { label: 'Contact', url: '/contact' },
    { label: 'Support', url: '/support' },
  ],
  email: 'hello@company.com',
  phone: '+1234567890',
};

export default footerElementDefaultConfig;
