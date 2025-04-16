"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useUser } from "@/providers/userProvider";
import { useApiQuery } from "@/hooks/useApi";
import { TeamPermission, TeamRole } from "@/interfaces/team";
import { Response } from "@/interfaces/response";

// Interface to represent the permissions cache for each role
interface PermissionCache {
	[TeamRole.ADMIN]: Record<TeamPermission, boolean>;
	[TeamRole.MEMBER]: Record<TeamPermission, boolean>;
	[TeamRole.VIEWER]: Record<TeamPermission, boolean>;
}

interface PermissionContextType {
	checkPermission: (permission: TeamPermission) => boolean;
	isLoading: boolean;
	refetchPermissions: () => void;
}

export const PermissionContext = createContext<
	PermissionContextType | undefined
>(undefined);

export function PermissionProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const { user, activeAccount, teamMemberships, teams } = useUser();
	const [permissionsCache, setPermissionsCache] = useState<PermissionCache>({
		[TeamRole.ADMIN]: {} as Record<TeamPermission, boolean>,
		[TeamRole.MEMBER]: {} as Record<TeamPermission, boolean>,
		[TeamRole.VIEWER]: {} as Record<TeamPermission, boolean>,
	});

	// Only fetch permissions for team context
	const isTeamContext = activeAccount?.type === "team";
	const teamId = isTeamContext ? (activeAccount.id as string) : "";
	const isOwnerOrAdmin = React.useMemo(() => {
		if (!isTeamContext || !teamId) return false;

		// Check if user is owner
		const team = teams.find((t) => t.id === teamId);
		if (team?.ownerId === user?.id) return true;

		// Check if user is admin
		const membership = teamMemberships.find((m) => m.teamId === teamId);
		return membership?.role === TeamRole.ADMIN;
	}, [isTeamContext, teamId, teams, user?.id, teamMemberships]);

	// Fetch permissions for all roles
	const {
		data: adminPermissionsData,
		isFetching: isFetchingAdmin,
		refetch: refetchAdmin,
	} = useApiQuery<Response<any>>(
		["team-permissions", teamId, TeamRole.ADMIN],
		isTeamContext && teamId
			? `/teams/${teamId}/permissions/roles/${TeamRole.ADMIN}`
			: "",
		{
			enabled: isTeamContext && !!teamId && isOwnerOrAdmin,
		}
	);

	const {
		data: memberPermissionsData,
		isFetching: isFetchingMember,
		refetch: refetchMember,
	} = useApiQuery<Response<any>>(
		["team-permissions", teamId, TeamRole.MEMBER],
		isTeamContext && teamId
			? `/teams/${teamId}/permissions/roles/${TeamRole.MEMBER}`
			: "",
		{
			enabled: isTeamContext && !!teamId && isOwnerOrAdmin,
		}
	);

	const {
		data: viewerPermissionsData,
		isFetching: isFetchingViewer,
		refetch: refetchViewer,
	} = useApiQuery<Response<any>>(
		["team-permissions", teamId, TeamRole.VIEWER],
		isTeamContext && teamId
			? `/teams/${teamId}/permissions/roles/${TeamRole.VIEWER}`
			: "",
		{
			enabled: isTeamContext && !!teamId && isOwnerOrAdmin,
		}
	);

	// Helper function to process permissions data
	const processPermissionsData = (
		data: any
	): Record<TeamPermission, boolean> => {
		const result = {} as Record<TeamPermission, boolean>;

		if (!data) return result;

		// Check if data is an array
		if (Array.isArray(data)) {
			data.forEach((permission) => {
				if (
					permission &&
					typeof permission === "object" &&
					"permission" in permission &&
					"enabled" in permission
				) {
					const permKey = permission.permission as TeamPermission;
					result[permKey] = Boolean(permission.enabled);
				}
			});
		}
		// If data is an object with permissions as keys
		else if (typeof data === "object" && data !== null) {
			Object.entries(data).forEach(([key, value]) => {
				if (typeof value === "object" && value !== null && "enabled" in value) {
					const permKey = key as TeamPermission;
					result[permKey] = Boolean((value as { enabled: unknown }).enabled);
				} else if (typeof value === "boolean") {
					const permKey = key as TeamPermission;
					result[permKey] = value;
				}
			});
		}

		return result;
	};

	// Update permissions cache when data changes
	useEffect(() => {
		if (adminPermissionsData?.data) {
			const adminPerms = processPermissionsData(adminPermissionsData.data);
			setPermissionsCache((prev) => ({
				...prev,
				[TeamRole.ADMIN]: adminPerms,
			}));
		}
	}, [adminPermissionsData]);

	useEffect(() => {
		if (memberPermissionsData?.data) {
			const memberPerms = processPermissionsData(memberPermissionsData.data);
			setPermissionsCache((prev) => ({
				...prev,
				[TeamRole.MEMBER]: memberPerms,
			}));
		}
	}, [memberPermissionsData]);

	useEffect(() => {
		if (viewerPermissionsData?.data) {
			const viewerPerms = processPermissionsData(viewerPermissionsData.data);
			setPermissionsCache((prev) => ({
				...prev,
				[TeamRole.VIEWER]: viewerPerms,
			}));
		}
	}, [viewerPermissionsData]);

	// Function to refetch all permissions
	const refetchPermissions = () => {
		if (isTeamContext && teamId && isOwnerOrAdmin) {
			refetchAdmin();
			refetchMember();
			refetchViewer();
		}
	};

	// The main permission checking function
	const checkPermission = (permission: TeamPermission): boolean => {
		// If not in a team context, it's the user's own account, so allow everything
		if (!isTeamContext) {
			return true;
		}

		// Check if user is a team owner
		const team = teams.find((t) => t.id === teamId);
		if (team?.ownerId === user?.id) {
			return true;
		}

		// Find user's role in the team
		const membership = teamMemberships.find((m) => m.teamId === teamId);
		if (!membership) {
			return false;
		}

		// Check cached permissions for the user's role
		const role = membership.role;

		// Admin users have all permissions by default, but we can override with specific settings
		if (role === TeamRole.ADMIN) {
			return permissionsCache[role][permission] !== false; // If undefined or true, return true
		}

		// For other roles, check the specific permission from the cache
		return !!permissionsCache[role][permission];
	};

	const isLoading = isFetchingAdmin || isFetchingMember || isFetchingViewer;

	return (
		<PermissionContext.Provider
			value={{
				checkPermission,
				isLoading,
				refetchPermissions,
			}}
		>
			{children}
		</PermissionContext.Provider>
	);
}

export function usePermission() {
	const context = useContext(PermissionContext);
	if (context === undefined) {
		throw new Error("usePermission must be used within a PermissionProvider");
	}
	return context;
}
