import { FooterElementConfig } from '@/interfaces/leads-page';

const footerElementDefaultConfig: FooterElementConfig = {
  showLogo: true,
  logoSrc: '',
  companyName: 'Your Company Name',
  companyDescriptionText:
    'Transforming businesses through innovative solutions and exceptional service. Join thousands of satisfied customers who trust us to deliver results.',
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
  email: { label: 'Email', emailAddress: 'hello@company.com' },
  phone: { label: 'Phone', phoneNumber: '+1234567890' },
  copyrightText: `© ${new Date().getFullYear()} Your Company Name. All rights reserved.`,
  securityDisclaimerText:
    'This website is protected by industry-standard security measures. Your data is encrypted and secure.',
};

export default footerElementDefaultConfig;
