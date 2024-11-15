export interface ApiKey {
   id: string;
   name: string;
   key: string;
   isActive: boolean;
   lastUsedAt: Date | null;
   createdAt: Date;
}

export interface CreateApiKeyDto {
   name: string;
}