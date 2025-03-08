export interface UserProfile {
   id: string;
   name: string;
   email: string;
}

export enum ContactSource {
   MANUAL = 'manual',
   CSV_IMPORT = 'csv_import',
   LINKEDIN = 'linkedin',
   INSTAGRAM = 'instagram',
   WEBHOOK = 'webhook',
   FORM_SUBMISSION = 'form_submission'
}