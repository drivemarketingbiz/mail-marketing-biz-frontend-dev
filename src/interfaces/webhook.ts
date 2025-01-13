export interface Webhook {
   id: string;
   description: string;
   webhookUrl: string;
   secretKey: string;
   isActive: boolean;
   createdAt: string;
} 