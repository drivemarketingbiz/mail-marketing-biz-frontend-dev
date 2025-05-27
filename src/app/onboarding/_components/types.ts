export interface ServiceOffering {
   serviceCategory: string;
   specificService: string;
   additionalDetails: string;
}

export interface TargetAudience {
   ageRange: string;
   interests: string[];
   incomeLevel: string;
   location: string;
   businessType: string;
   additionalDetails: string;
}

export interface ProblemsSolved {
   selectedProblems: string[];
   additionalDetails: string;
}

export interface TransformationExperience {
   selectedTransformations: string[];
   additionalDetails: string;
}

export interface ResultsTimeline {
   timeframe: string;
   milestones: string[];
   additionalDetails: string;
}

export interface FormData {
   service: ServiceOffering;
   targetAudience: TargetAudience;
   problemSolved: ProblemsSolved;
   transformation: TransformationExperience;
   resultsTimeline: ResultsTimeline;
}

export interface Question {
   id: keyof FormData;
   question: string;
   subtitle?: string;
   placeholder?: string;
   type: "service" | "audience" | "problems" | "transformation" | "timeline" | "input" | "textarea";
}

// Service Categories and Options
export const serviceCategories = [
   "Consulting & Advisory",
   "Digital Marketing",
   "Web Development",
   "Graphic Design",
   "Content Creation",
   "Coaching & Training",
   "Online Courses",
   "Software Solutions",
   "E-commerce Products",
   "Professional Services",
   "Health & Wellness",
   "Financial Services",
   "Real Estate",
   "Legal Services",
   "Photography",
   "Event Planning"
];

export const specificServices = {
   "Consulting & Advisory": [
      "Business Strategy Consulting",
      "Marketing Consultation",
      "Financial Advisory",
      "Operations Consulting",
      "Technology Consulting",
      "HR Consulting"
   ],
   "Digital Marketing": [
      "SEO Services",
      "Social Media Management",
      "PPC Advertising",
      "Email Marketing",
      "Content Marketing",
      "Influencer Marketing"
   ],
   "Web Development": [
      "Website Design",
      "E-commerce Development",
      "Mobile App Development",
      "Custom Software",
      "WordPress Development",
      "Landing Page Creation"
   ],
   "Graphic Design": [
      "Logo Design",
      "Brand Identity",
      "Print Design",
      "UI/UX Design",
      "Packaging Design",
      "Marketing Materials"
   ],
   "Content Creation": [
      "Blog Writing",
      "Video Production",
      "Podcast Production",
      "Copywriting",
      "Social Media Content",
      "Technical Writing"
   ],
   "Coaching & Training": [
      "Life Coaching",
      "Business Coaching",
      "Career Coaching",
      "Executive Coaching",
      "Skills Training",
      "Leadership Development"
   ],
   "Online Courses": [
      "Business Course",
      "Marketing Course",
      "Technical Course",
      "Personal Development",
      "Creative Course",
      "Language Learning"
   ],
   "Software Solutions": [
      "SaaS Product",
      "Mobile App",
      "Desktop Software",
      "Web Application",
      "API Development",
      "System Integration"
   ],
   "E-commerce Products": [
      "Physical Products",
      "Digital Downloads",
      "Subscription Box",
      "Handmade Items",
      "Print-on-Demand",
      "Dropshipping"
   ],
   "Professional Services": [
      "Accounting",
      "Legal Services",
      "Insurance",
      "Real Estate",
      "Healthcare",
      "Education"
   ],
   "Health & Wellness": [
      "Fitness Training",
      "Nutrition Consulting",
      "Mental Health Services",
      "Wellness Coaching",
      "Medical Services",
      "Therapy Services"
   ],
   "Financial Services": [
      "Investment Advisory",
      "Tax Preparation",
      "Insurance Services",
      "Loan Services",
      "Financial Planning",
      "Wealth Management"
   ],
   "Real Estate": [
      "Residential Sales",
      "Commercial Real Estate",
      "Property Management",
      "Real Estate Investment",
      "Mortgage Services",
      "Property Development"
   ],
   "Legal Services": [
      "Corporate Law",
      "Personal Injury",
      "Family Law",
      "Criminal Defense",
      "Intellectual Property",
      "Contract Law"
   ],
   "Photography": [
      "Wedding Photography",
      "Portrait Photography",
      "Commercial Photography",
      "Real Estate Photography",
      "Event Photography",
      "Product Photography"
   ],
   "Event Planning": [
      "Wedding Planning",
      "Corporate Events",
      "Birthday Parties",
      "Conference Planning",
      "Trade Shows",
      "Social Events"
   ]
};

// Target Audience Options
export const ageRanges = [
   "18-25", "26-35", "36-45", "46-55", "56-65", "65+"
];

export const interestOptions = [
   "Technology", "Business Growth", "Marketing", "Health & Wellness",
   "Finance", "Education", "E-commerce", "Real Estate", "Fitness",
   "Food & Dining", "Travel", "Fashion", "Home Improvement",
   "Professional Development", "Social Media", "Entrepreneurship"
];

export const incomeLevels = [
   "Under $30K", "$30K - $50K", "$50K - $75K", "$75K - $100K",
   "$100K - $150K", "$150K - $250K", "$250K+"
];

export const locationTypes = [
   "Local (City/Region)", "National", "International", "Online/Remote"
];

export const businessTypes = [
   "Small Business Owners", "Entrepreneurs", "Corporate Executives",
   "Freelancers", "Consultants", "E-commerce Owners", "Content Creators",
   "Healthcare Professionals", "Real Estate Agents", "Coaches",
   "Service Providers", "B2B Companies", "B2C Companies"
];

// Problem Options
export const problemOptions = [
   "Lack of quality leads",
   "Low website traffic",
   "Poor conversion rates",
   "High customer acquisition costs",
   "Inconsistent revenue",
   "Time management issues",
   "Overwhelmed by competition",
   "Poor online visibility",
   "Difficulty scaling business",
   "Cash flow problems",
   "Lack of brand awareness",
   "Ineffective marketing strategies",
   "Low customer retention",
   "Operational inefficiencies",
   "Stress and burnout",
   "Lack of digital presence",
   "Poor customer experience",
   "Pricing challenges",
   "Team productivity issues",
   "Technology challenges"
];

// Transformation Options
export const transformationOptions = [
   "Financial freedom",
   "Increased revenue",
   "Business growth",
   "Improved health",
   "Weight loss",
   "Better fitness",
   "Personal confidence",
   "Professional success",
   "Career advancement",
   "Time freedom",
   "Work-life balance",
   "Stress reduction",
   "Better relationships",
   "Improved skills",
   "Educational advancement",
   "Creative fulfillment",
   "Digital presence",
   "Brand recognition",
   "Market leadership",
   "Operational efficiency",
   "Customer satisfaction",
   "Team productivity",
   "Innovation capability",
   "Competitive advantage",
   "Peace of mind",
   "Life satisfaction",
   "Personal growth",
   "Social impact",
   "Legacy building",
   "Independence"
];

// Results Timeline Options
export const timeframeOptions = [
   "Immediately (1-3 days)",
   "Within 1 week",
   "Within 2 weeks",
   "Within 1 month (30 days)",
   "Within 2-3 months",
   "Within 6 months",
   "Within 1 year",
   "1-2 years",
   "2+ years",
   "Ongoing/Progressive results"
];

export const milestoneOptions = [
   "First consultation/session completed",
   "Initial strategy implemented",
   "First leads generated",
   "First sale/conversion",
   "Process optimization complete",
   "Team training finished",
   "System fully operational",
   "First measurable improvement",
   "Break-even point reached",
   "ROI becomes positive",
   "Significant growth milestone",
   "Market presence established",
   "Customer satisfaction improved",
   "Operational efficiency gained",
   "Revenue target achieved",
   "Cost reduction realized",
   "Brand awareness increased",
   "Competitive advantage gained",
   "Automation implemented",
   "Scalability achieved"
];

// Questions Configuration
export const questions: Question[] = [
   {
      id: "service",
      question: "What one service would you like to market on this funnel?",
      subtitle: "Select your main service category and specify the exact service",
      type: "service",
   },
   {
      id: "targetAudience",
      question: "Who does your business serve?",
      subtitle: "Help us understand your ideal customer with specific details",
      type: "audience",
   },
   {
      id: "problemSolved",
      question: "What specific problem does your product/service solve?",
      subtitle: "Select the main problems your customers face (choose 2-4)",
      type: "problems",
   },
   {
      id: "transformation",
      question: "What's the #1 transformation your customers experience?",
      subtitle: "Select the main transformations your customers achieve (choose 2-3)",
      type: "transformation",
   },
   {
      id: "resultsTimeline",
      question: "How quickly do customers start seeing meaningful results?",
      subtitle: "Select timeframe and key milestones customers can expect",
      type: "timeline",
   },
]; 