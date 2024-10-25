export enum ScrapingStatus {
   COMPLETED = "completed",
   PENDING = "pending",
   FAILED = "failed",
   IN_PROGRESS = "in_progress"
}

export enum ScrapingMethod {
   USERNAME = "username",
   POST = "post"
}

export enum ScrapingType {
   INSTAGRAM = "instagram",
   TIKTOK = "tiktok",
   TWITTER = "twitter"
}

export interface ScrapingJob {
   id: string;

   username: string;
   method: ScrapingMethod;
   type: ScrapingType;
   scrapLimit: string;
   postLink: string;

   scrapeFollowers: boolean;
   scrapeFollowing: boolean;
   scrapeComments: boolean;
   scrapeLikes: boolean;

   contactsScraped: number;
   emailsCollected: number;
   verifiedEmails: number;

   status: ScrapingStatus;

   createdAt: string;
   updatedAt: string;
}

export function isScrapingStatus(status: string): status is ScrapingStatus {
   return Object.values(ScrapingStatus).includes(status as ScrapingStatus);
}

export function isScrapingType(type: string): type is ScrapingType {
   return Object.values(ScrapingType).includes(type as ScrapingType);
}

export function isScrapingMethod(method: string): method is ScrapingMethod {
   return Object.values(ScrapingMethod).includes(method as ScrapingMethod);
}
