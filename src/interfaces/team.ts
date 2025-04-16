export enum TeamRole {
   ADMIN = 'admin',
   MEMBER = 'member',
   VIEWER = 'viewer'
}

export enum TeamPermission {
   // Team management permissions
   MANAGE_TEAM_SETTINGS = 'manage_team_settings',
   INVITE_MEMBERS = 'invite_members',
   REMOVE_MEMBERS = 'remove_members',
   MANAGE_MEMBER_ROLES = 'manage_member_roles',

   // Data Collection permissions
   VIEW_SCRAPING = 'view_scraping',
   CREATE_SCRAPING = 'create_scraping',
   EDIT_SCRAPING = 'edit_scraping',
   DELETE_SCRAPING = 'delete_scraping',

   VIEW_CONTACTS = 'view_contacts',
   CREATE_CONTACTS = 'create_contacts',
   EDIT_CONTACTS = 'edit_contacts',
   DELETE_CONTACTS = 'delete_contacts',

   VIEW_LEAD_FORMS = 'view_lead_forms',
   CREATE_LEAD_FORMS = 'create_lead_forms',
   EDIT_LEAD_FORMS = 'edit_lead_forms',
   DELETE_LEAD_FORMS = 'delete_lead_forms',

   VIEW_MEETINGS = 'view_meetings',
   CREATE_MEETINGS = 'create_meetings',
   EDIT_MEETINGS = 'edit_meetings',
   DELETE_MEETINGS = 'delete_meetings',

   VIEW_CONVERSATIONS = 'view_conversations',
   CREATE_CONVERSATIONS = 'create_conversations',
   EDIT_CONVERSATIONS = 'edit_conversations',
   DELETE_CONVERSATIONS = 'delete_conversations',

   // Email Operations permissions
   VIEW_EMAIL_VERIFICATION = 'view_email_verification',
   CREATE_EMAIL_VERIFICATION = 'create_email_verification',
   EDIT_EMAIL_VERIFICATION = 'edit_email_verification',
   DELETE_EMAIL_VERIFICATION = 'delete_email_verification',

   VIEW_EMAIL_CAMPAIGNS = 'view_email_campaigns',
   CREATE_EMAIL_CAMPAIGNS = 'create_email_campaigns',
   EDIT_EMAIL_CAMPAIGNS = 'edit_email_campaigns',
   DELETE_EMAIL_CAMPAIGNS = 'delete_email_campaigns',

   VIEW_CONNECT_EMAIL = 'view_connect_email',
   CREATE_CONNECT_EMAIL = 'create_connect_email',
   EDIT_CONNECT_EMAIL = 'edit_connect_email',
   DELETE_CONNECT_EMAIL = 'delete_connect_email',

   VIEW_WARMUP_EMAIL = 'view_warmup_email',
   CREATE_WARMUP_EMAIL = 'create_warmup_email',
   EDIT_WARMUP_EMAIL = 'edit_warmup_email',
   DELETE_WARMUP_EMAIL = 'delete_warmup_email',

   // System permissions
   VIEW_SETTINGS = 'view_settings',
   EDIT_SETTINGS = 'edit_settings'
}

export interface TeamRolePermission {
   id: string;
   teamId: string;
   role: TeamRole;
   permission: TeamPermission;
   enabled: boolean;
   createdAt: string;
   updatedAt: string;
}

export interface UpdateRolePermissionsDto {
   permissions: { permission: TeamPermission; enabled: boolean }[];
}

export interface Team {
   id: string;
   name: string;
   description?: string;
   ownerId: string;
   owner?: User;
   members?: TeamMember[];
   createdAt: string;
   updatedAt: string;
}

export interface TeamMember {
   id: string;
   teamId: string;
   team?: Team;
   userId: string;
   user?: User;
   role: TeamRole;
   isActive: boolean;
   invitationToken?: string;
   invitationEmail?: string;
   acceptedAt?: string;
   createdAt: string;
   updatedAt: string;
   isOwner?: boolean;
   displayRole?: TeamRole;
}

export interface User {
   id: string;
   email: string;
   firstName: string;
   lastName?: string;
}

export interface CreateTeamDto {
   name: string;
   description?: string;
}

export interface UpdateTeamDto {
   name?: string;
   description?: string;
}

export interface InviteTeamMemberDto {
   email: string;
   role: TeamRole;
}

export interface UpdateTeamMemberDto {
   role: TeamRole;
}

export interface TeamStats {
   memberTeams: number;
   ownedTeams: number;
   totalMembers: number;
   totalPendingInvitations: number;
   totalTeams: number;
}

export interface TeamSummary {
   id: string;
   name: string;
   description?: string;
   memberCount: number;
   role: TeamRole;
   isOwner: boolean;
} 