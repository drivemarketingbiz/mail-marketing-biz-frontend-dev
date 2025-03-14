export enum TeamRole {
   ADMIN = 'admin',
   MEMBER = 'member',
   VIEWER = 'viewer'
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