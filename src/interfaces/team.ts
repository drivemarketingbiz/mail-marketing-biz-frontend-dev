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

   // Content permissions
   VIEW_CONTENT = 'view_content',
   CREATE_CONTENT = 'create_content',
   EDIT_CONTENT = 'edit_content',
   DELETE_CONTENT = 'delete_content',

   // Campaign permissions
   VIEW_CAMPAIGNS = 'view_campaigns',
   CREATE_CAMPAIGNS = 'create_campaigns',
   EDIT_CAMPAIGNS = 'edit_campaigns',
   DELETE_CAMPAIGNS = 'delete_campaigns',

   // Analytics permissions
   VIEW_ANALYTICS = 'view_analytics',
   EXPORT_ANALYTICS = 'export_analytics',

   // Billing permissions
   MANAGE_BILLING = 'manage_billing',
   VIEW_BILLING = 'view_billing'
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