export interface EmailProviderConfig {
   name: string;
   smtpHost: string;
   smtpPort: number;
   imapHost: string;
   imapPort: number;
   domainName: string;
   alternativeDomains?: string[];
   secure: boolean;
   description?: string;
}

export const emailProviders: Record<string, EmailProviderConfig> = {
   gmail: {
      name: "Gmail",
      smtpHost: "smtp.gmail.com",
      smtpPort: 587,
      imapHost: "imap.gmail.com",
      imapPort: 993,
      domainName: "gmail.com",
      secure: true,
      description: "Google Gmail service"
   },
   outlook: {
      name: "Outlook",
      smtpHost: "smtp-mail.outlook.com",
      smtpPort: 587,
      imapHost: "outlook.office365.com",
      imapPort: 993,
      domainName: "outlook.com",
      alternativeDomains: ["hotmail.com", "live.com", "msn.com"],
      secure: true,
      description: "Microsoft Outlook service (includes Hotmail, Live, MSN)"
   },
   yahoo: {
      name: "Yahoo Mail",
      smtpHost: "smtp.mail.yahoo.com",
      smtpPort: 587,
      imapHost: "imap.mail.yahoo.com",
      imapPort: 993,
      domainName: "yahoo.com",
      secure: true,
      description: "Yahoo Mail service"
   },
   zoho: {
      name: "Zoho Mail",
      smtpHost: "smtp.zoho.com",
      smtpPort: 587,
      imapHost: "imap.zoho.com",
      imapPort: 993,
      domainName: "zoho.com",
      secure: true,
      description: "Zoho Mail service"
   },
   aol: {
      name: "AOL Mail",
      smtpHost: "smtp.aol.com",
      smtpPort: 587,
      imapHost: "imap.aol.com",
      imapPort: 993,
      domainName: "aol.com",
      secure: true,
      description: "AOL Mail service"
   },
   protonmail: {
      name: "ProtonMail",
      smtpHost: "smtp.protonmail.ch",
      smtpPort: 587,
      imapHost: "imap.protonmail.ch",
      imapPort: 993,
      domainName: "protonmail.com",
      secure: true,
      description: "ProtonMail secure email service"
   },
   office365: {
      name: "Office 365",
      smtpHost: "smtp.office365.com",
      smtpPort: 587,
      imapHost: "outlook.office365.com",
      imapPort: 993,
      domainName: "office365.com",
      secure: true,
      description: "Microsoft Office 365 service"
   },
   icloud: {
      name: "iCloud Mail",
      smtpHost: "smtp.mail.me.com",
      smtpPort: 587,
      imapHost: "imap.mail.me.com",
      imapPort: 993,
      domainName: "icloud.com",
      alternativeDomains: ["me.com", "mac.com"],
      secure: true,
      description: "Apple iCloud Mail service"
   },
   gmx: {
      name: "GMX Mail",
      smtpHost: "mail.gmx.com",
      smtpPort: 587,
      imapHost: "imap.gmx.com",
      imapPort: 993,
      domainName: "gmx.com",
      secure: true,
      description: "GMX Mail service"
   },
   mail_com: {
      name: "Mail.com",
      smtpHost: "smtp.mail.com",
      smtpPort: 587,
      imapHost: "imap.mail.com",
      imapPort: 993,
      domainName: "mail.com",
      secure: true,
      description: "Mail.com service"
   }
};

export const getProviderFromEmail = (email: string): EmailProviderConfig | null => {
   if (!email || !email.includes('@')) return null;

   const domain = email.split('@')[1].toLowerCase();

   // Check for exact domain matches (primary domain)
   for (const key in emailProviders) {
      const provider = emailProviders[key];
      if (domain === provider.domainName) {
         return provider;
      }
   }

   // Check for alternative domain matches
   for (const key in emailProviders) {
      const provider = emailProviders[key];
      if (provider.alternativeDomains && provider.alternativeDomains.includes(domain)) {
         return provider;
      }
   }

   // Check for subdomain matches (e.g., something.gmail.com should match gmail)
   for (const key in emailProviders) {
      const provider = emailProviders[key];
      if (domain.endsWith('.' + provider.domainName)) {
         return provider;
      }

      // Check subdomain matches for alternative domains too
      if (provider.alternativeDomains) {
         for (const altDomain of provider.alternativeDomains) {
            if (domain.endsWith('.' + altDomain)) {
               return provider;
            }
         }
      }
   }

   return null;
}; 