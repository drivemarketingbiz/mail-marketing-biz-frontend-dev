export interface CustomerHesitation {
   selectedHesitations: string[];
   mainHesitation: string;
   howYouAddress: string;
   additionalDetails: string;
}

export interface FirstStep {
   selectedSteps: string[];
   mainStep: string;
   whyExciting: string;
   additionalDetails: string;
}

export interface ProofGuarantees {
   selectedProofs: string[];
   guarantees: string[];
   successMetrics: string;
   additionalDetails: string;
}

export interface CustomerAction {
   preferredAction: string;
   reasonForChoice: string;
   followUpProcess: string;
   additionalDetails: string;
}

export interface CustomerPsychologyFormData {
   customerHesitation: CustomerHesitation;
   firstStep: FirstStep;
   proofGuarantees: ProofGuarantees;
   customerAction: CustomerAction;
}

export interface CustomerPsychologyQuestion {
   id: keyof CustomerPsychologyFormData;
   question: string;
   subtitle?: string;
   placeholder?: string;
   type: "hesitation" | "first-step" | "proof" | "action" | "input" | "textarea";
}

// Common customer hesitations
export const commonHesitations = [
   "It's too expensive",
   "I don't have time",
   "I'm not sure it will work for me",
   "I've been burned before",
   "I need to think about it",
   "I need to ask my spouse/partner",
   "I'm comparing other options",
   "I don't trust online purchases",
   "I'm worried about commitment",
   "I don't understand how it works",
   "The timing isn't right",
   "I'm not tech-savvy enough",
   "I don't have the budget right now",
   "I'm concerned about results",
   "I need more information first"
];

// Common exciting first steps
export const excitingFirstSteps = [
   "Getting immediate access to resources",
   "Completing a quick assessment",
   "Receiving a personalized plan",
   "Getting instant results",
   "Joining a community",
   "Starting with a simple task",
   "Getting one-on-one attention",
   "Seeing progress tracking",
   "Getting expert guidance",
   "Accessing templates/tools",
   "Learning from success stories",
   "Getting quick wins",
   "Understanding their situation better",
   "Feeling supported and understood",
   "Getting clarity on next steps"
];

// Types of proof and guarantees
export const proofTypes = [
   "Customer testimonials",
   "Case studies",
   "Before/after examples",
   "Money-back guarantee",
   "Free trial period",
   "Satisfaction guarantee",
   "Results guarantee",
   "Expert credentials",
   "Industry awards",
   "Media mentions",
   "Client reviews/ratings",
   "Success statistics",
   "Risk-free guarantee",
   "Progress milestones",
   "Refund policy"
];

// Customer action preferences
export const actionPreferences = [
   "Fill out a simple form",
   "Schedule a discovery call",
   "Book a consultation",
   "Start with a free trial",
   "Download a resource first",
   "Watch a demo video",
   "Take a quick assessment",
   "Join a webinar",
   "Get a custom quote",
   "Speak with a specialist"
];

export const customerPsychologyQuestions: CustomerPsychologyQuestion[] = [
   {
      id: "customerHesitation",
      question: "What's the biggest hesitation customers have before buying, and how do you address it?",
      subtitle: "Understanding customer objections helps us craft better messaging",
      type: "hesitation"
   },
   {
      id: "firstStep",
      question: "What's the easiest or most exciting first step a customer takes to start seeing results?",
      subtitle: "We'll highlight this to reduce friction and increase motivation",
      type: "first-step"
   },
   {
      id: "proofGuarantees",
      question: "What proof or guarantees do you offer that ensure success?",
      subtitle: "Social proof and guarantees build trust and reduce purchase anxiety",
      type: "proof"
   },
   {
      id: "customerAction",
      question: "Do you want customers to just fill out a form or schedule a call?",
      subtitle: "The right call-to-action can make or break conversions",
      type: "action"
   }
]; 