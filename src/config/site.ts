export type SiteConfig = {
   name: string
   description: string
   url: string
   siteStatus: SiteStatus
   links: {
      twitter: string
   }
}

export type SiteStatus = "coming soon" | "maintainance" | "live"

export const siteConfig: SiteConfig = {
   name: "AMS Shipcrew",
   description:
      "Get Your MVP to Market in Just 30 days",
   url: "https://ams.shipcrew.co",
   siteStatus: "coming soon",
   links: {
      twitter: "",
   },
}