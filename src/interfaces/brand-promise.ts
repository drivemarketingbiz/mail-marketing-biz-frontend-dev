export interface BrandPromise {
   id: string;
   dreamOutcome: string;
   timeToOutcome: string;
   likelihoodOfOutcome: string;
   fullPromise: string;
   stackedValue: string;
   benefits: string[];
   isSelected: boolean;
   createdAt: Date;
   updatedAt: Date;
}

export interface SaveBrandPromiseItem {
   dreamOutcome: string;
   timeToOutcome: string;
   likelihoodOfOutcome: string;
   fullPromise: string;
   stackedValue: string;
   benefits: string[];
   isSelected?: boolean;
}

export interface GenerateBrandPromiseRequest {
   customPrompt?: string;
}

export interface SaveBrandPromisesRequest {
   brandPromises: SaveBrandPromiseItem[];
} 