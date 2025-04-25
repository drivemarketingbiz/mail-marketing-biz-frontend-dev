// API endpoint constants
export const A2P_REGISTRATION_API = "/settings/a2p-registration";
export const PROFILE_NEEDS_API = `${A2P_REGISTRATION_API}/profile-needs`;
export const CUSTOMER_PROFILE_API = `${A2P_REGISTRATION_API}/customer-profile`;
export const BUSINESS_DETAILS_API = `${A2P_REGISTRATION_API}/business-details`;
export const BUSINESS_ADDRESS_API = `${A2P_REGISTRATION_API}/business-address`;
export const REVIEW_SUBMIT_API = `${A2P_REGISTRATION_API}/review-submit`;
export const BRAND_REGISTRATION_API = `${A2P_REGISTRATION_API}/brand-registration`;
export const BRAND_REGISTRATION_STATUS_API = `${BRAND_REGISTRATION_API}/status`;
export const CAMPAIGN_REGISTRATION_API = `${A2P_REGISTRATION_API}/campaign-registration`;
export const CAMPAIGN_REGISTRATION_STATUS_API = `${CAMPAIGN_REGISTRATION_API}/status`;
export const CAMPAIGN_RESUBMISSION_API = `${CAMPAIGN_REGISTRATION_API}/resubmit`;

// Step definitions
export const steps = [
   {
      id: "profile-needs",
      name: "Profile needs",
   },
   {
      id: "customer-profile",
      name: "Customer Profile",
   },
   {
      id: "business-details",
      name: "Business Details",
   },
   {
      id: "business-address",
      name: "Business Address",
   },
   {
      id: "review-submit",
      name: "Review and Submit",
   },
   {
      id: "register-brand",
      name: "Register Brand",
   },
   {
      id: "campaign-registration",
      name: "Campaign Registration",
   },
   {
      id: "campaign-status",
      name: "Campaign Status",
   },
]; 