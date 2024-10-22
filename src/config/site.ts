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
   name: "MooseMail",
   description: "Grow Your Business with Targeted Lead Generation",
   url: "https://ams.shipcrew.co",
   logo: "/images/logo.png",
   siteStatus: "coming soon",
   links: {
      twitter: "",
   },
}