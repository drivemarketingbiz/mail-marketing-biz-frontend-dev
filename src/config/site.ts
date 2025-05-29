export type SiteConfig = {
   name: string
   domain: string
   description: string
   tagline: string
   url: string
   logo: string
   siteStatus: SiteStatus
   links: {
      twitter: string
   }
   redirectUrl: string
}

export type SiteStatus = "coming soon" | "maintainance" | "live"

export const siteConfig: SiteConfig = {
   name: "marketing.biz",
   domain: "api-mail.marketing.biz",
   tagline: "The best way to manage your leads",
   description: "Find verified leads, send targeted emails, and track your results - all in one place.",
   url: "https://app.marketing.biz",
   logo: "/images/logo.png",
   siteStatus: "live",
   links: {
      twitter: "",
   },
   redirectUrl: "/conversations",
}