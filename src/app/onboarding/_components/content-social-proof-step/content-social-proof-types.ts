export interface ProductPhoto {
   file: File;
   url: string;
   id: string;
}

export interface ProductPhotos {
   photos: ProductPhoto[];
   hasPhotos: boolean;
}

export interface FetchedReview {
   name: string;
   rating: number;
   content: string;
   date: string;
   platform: string;
}

export interface FetchReviewsResponse {
   reviews: FetchedReview[];
   platform: string;
   url: string;
   totalCount: number;
   success: boolean;
   error?: string;
}

export interface ReviewInfo {
   platform: string;
   url: string;
   customPlatform: string;
   fetchedReviews?: FetchedReview[];
   isReviewsFetched?: boolean;
}

export interface ContentSocialProofFormData {
   photos: ProductPhotos;
   reviews: ReviewInfo;
}

export interface Question {
   id: string;
   question: string;
   subtitle?: string;
   type: "photos" | "reviews";
}

// Common review platforms
export const reviewPlatforms = [
   {
      name: "Google Reviews",
      id: "google",
      placeholder: "https://www.google.com/maps/place/your-business",
      example: "Google My Business page"
   },
   {
      name: "Yelp",
      id: "yelp",
      placeholder: "https://www.yelp.com/biz/your-business",
      example: "Yelp business page"
   },
   {
      name: "Facebook",
      id: "facebook",
      placeholder: "https://www.facebook.com/your-business",
      example: "Facebook business page"
   },
   {
      name: "Trustpilot",
      id: "trustpilot",
      placeholder: "https://www.trustpilot.com/review/yourwebsite.com",
      example: "Trustpilot profile"
   },
   {
      name: "Better Business Bureau",
      id: "bbb",
      placeholder: "https://www.bbb.org/us/your-business",
      example: "BBB business profile"
   },
   {
      name: "LinkedIn",
      id: "linkedin",
      placeholder: "https://www.linkedin.com/company/your-business",
      example: "LinkedIn company page"
   },
   {
      name: "Amazon",
      id: "amazon",
      placeholder: "https://www.amazon.com/dp/your-product-id",
      example: "Amazon product page"
   },
   {
      name: "Etsy",
      id: "etsy",
      placeholder: "https://www.etsy.com/shop/your-shop",
      example: "Etsy shop page"
   },
   {
      name: "Other",
      id: "other",
      placeholder: "Enter your review platform URL",
      example: "Any other review platform"
   }
];

export const questions: Question[] = [
   {
      id: "photos",
      question: "Upload relevant photos of your product or service",
      subtitle: "Share images that showcase your work and help build trust with potential customers",
      type: "photos"
   },
   {
      id: "reviews",
      question: "Where are your reviews hosted?",
      subtitle: "We'll scrape the first 4 reviews to showcase your social proof",
      type: "reviews"
   }
]; 