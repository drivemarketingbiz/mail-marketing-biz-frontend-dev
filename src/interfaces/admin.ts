import { SubscriptionStatus, BillingInterval } from './billing';

export interface AdminUser {
   id: string;
   firstName: string;
   lastName: string;
   email: string;
   createdAt: string;
   isSuspended: boolean;
}

export interface AdminSubscription {
   id: string;
   user: AdminUser;
   lunarPayCustomerId: number | null;
   lunarPaySubscriptionId: string | null;
   planId: string;
   planName: string;
   status: SubscriptionStatus;
   billingInterval: BillingInterval;
   nextBillDate: string;
   amount: number;
   currency: string;
   metadata: Record<string, any> | null;
   createdAt: string;
   updatedAt: string;
   cancelledAt: string | null;
}

export interface AdminSubscriptionsResponse {
   subscriptions: AdminSubscription[];
   total: number;
}

export interface SubscriptionStats {
   totalSubscriptions: number;
   activeSubscriptions: number;
   monthlyRevenue: number;
   yearlyRevenue: number;
   pastDueSubscriptions: number;
   cancelledSubscriptions: number;
   freeSubscriptions: number;
   paidSubscriptions: number;
} 