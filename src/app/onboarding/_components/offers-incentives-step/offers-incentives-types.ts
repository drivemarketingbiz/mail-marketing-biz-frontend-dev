export interface FreeValueOffer {
   offerType: string;
   offerDetails: string;
   additionalDetails: string;
}

export interface IrresistibleIncentive {
   incentiveType: string;
   incentiveDetails: string;
   additionalDetails: string;
}

export interface FormData {
   freeValue: FreeValueOffer;
   incentive: IrresistibleIncentive;
}

export interface Question {
   id: keyof FormData;
   question: string;
   subtitle?: string;
   placeholder?: string;
   type: "free-value" | "incentive" | "input" | "textarea";
}

// Free Value Offer Types
export const freeValueOfferTypes = [
   "Discount/Percentage Off",
   "Free Trial/Sample",
   "Free Digital Resource",
   "Free Training/Webinar",
   "Free Template/Tool",
   "Buy One Get One",
   "Free Bonus Content",
   "Free Assessment",
   "Free Setup/Installation",
];

// Incentive Types
export const incentiveTypes = [
   "Limited-Time Discount",
   "Exclusive Bonus",
   "Money-Back Guarantee",
   "Free Upgrade/Add-on",
   "Limited Quantity Offer",
   "Early Bird Special",
   "Bundle Deal",
   "Loyalty Reward",
   "Referral Bonus",
   "Urgency-Based Offer",
];

// Specific incentives based on type
export const specificIncentives = {
   "Limited-Time Discount": [
      "48-hour flash sale",
      "Weekend special pricing",
      "End of month discount",
      "Holiday promotion",
      "Anniversary sale",
      "Last chance pricing",
   ],
   "Exclusive Bonus": [
      "VIP member access",
      "Exclusive content bundle",
      "Premium feature access",
      "Personal consultation",
      "Custom strategy session",
      "Priority support",
   ],
   "Money-Back Guarantee": [
      "30-day money back",
      "60-day guarantee",
      "100% satisfaction guarantee",
      "No questions asked refund",
      "Risk-free trial",
      "Double your money back",
   ],
   "Free Upgrade/Add-on": [
      "Free premium features",
      "Complimentary upgrade",
      "Free additional services",
      "Bonus features included",
      "Free next tier access",
      "Complimentary add-ons",
   ],
   "Limited Quantity Offer": [
      "Only 10 spots available",
      "First 50 customers only",
      "Limited edition access",
      "Exclusive membership slots",
      "Early access passes",
      "VIP tier availability",
   ],
   "Early Bird Special": [
      "Pre-launch pricing",
      "Early access discount",
      "Founder's rate",
      "Beta user pricing",
      "First movers advantage",
      "Launch week special",
   ],
   "Bundle Deal": [
      "Complete package discount",
      "Buy 2 get 1 free",
      "All-in-one special",
      "Combo offer savings",
      "Package deal pricing",
      "Suite discount",
   ],
   "Loyalty Reward": [
      "Returning customer bonus",
      "Loyalty points program",
      "Member exclusive pricing",
      "Repeat buyer discount",
      "VIP customer perks",
      "Long-term client benefits",
   ],
   "Referral Bonus": [
      "Refer a friend discount",
      "Mutual referral rewards",
      "Commission for referrals",
      "Bonus for introductions",
      "Network rewards program",
      "Partnership incentives",
   ],
   "Urgency-Based Offer": [
      "Today only special",
      "While supplies last",
      "Limited time availability",
      "Act now pricing",
      "Countdown offer",
      "Last chance deal",
   ],
};

export const questions: Question[] = [
   {
      id: "freeValue",
      question: "What is some free value you'd like to offer?",
      subtitle: "Discount or something else of value. Can't be something the customer would expect to be free like a quote or consultation",
      type: "free-value",
   },
   {
      id: "incentive",
      question: "What's one irresistible incentive or bonus you could offer to drive action?",
      subtitle: "Ex: Discounts, free bonuses, limited-time offers, money-back guarantee, extra services, etc.",
      type: "incentive",
   },
]; 