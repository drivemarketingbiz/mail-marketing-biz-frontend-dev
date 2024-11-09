export type SiteConfig = {
   name: string
   description: string
   url: string
   logo: string
   siteStatus: SiteStatus
   links: {
      twitter: string
   }
}

export type SiteStatus = "coming soon" | "maintainance" | "live"

export const siteConfig: SiteConfig = {
   name: "Moosemail",
   description: "Find verified leads, send targeted emails, and track your results - all in one place.",
   url: "https://moosemail.io",
   logo: "/images/logo.png",
   siteStatus: "live",
   links: {
      twitter: "",
   },
}