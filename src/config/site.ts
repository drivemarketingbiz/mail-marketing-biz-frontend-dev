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
   name: "MooseMail",
   description: "Grow Your Business with Targeted Lead Generation",
   url: "https://ams.shipcrew.co",
   siteStatus: "coming soon",
   links: {
      twitter: "",
   },
}