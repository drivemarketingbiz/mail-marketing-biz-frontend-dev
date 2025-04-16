"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useUser } from "@/providers/userProvider";
import { useApiQuery } from "@/hooks/useApi";
import { TeamPermission, TeamRole } from "@/interfaces/team";
import { Response } from "@/interfaces/response";

// Updated to store only user permissions instead of all roles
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
	// Updated to store only the user's permissions
	const [userPermissions, setUserPermissions] = useState<
		Record<TeamPermission, boolean>
	>({} as Record<TeamPermission, boolean>);

	// Only fetch permissions for team context
	const isTeamContext = activeAccount?.type === "team";
	const teamId = isTeamContext ? (activeAccount.id as string) : "";

	// Find user's role in the team
	const userTeamRole = React.useMemo(() => {
		if (!isTeamContext || !teamId) return null;

		// Check if user is owner
		const team = teams.find((t) => t.id === teamId);
		if (team?.ownerId === user?.id) return TeamRole.ADMIN; // Owners have admin privileges

		// Get user's role
		const membership = teamMemberships.find((m) => m.teamId === teamId);
		return membership?.role || null;
	}, [isTeamContext, teamId, teams, user?.id, teamMemberships]);

	// Fetch only the current user's permissions
	const {
		data: userPermissionsData,
		isFetching: isFetchingPermissions,
		refetch: refetchUserPermissions,
	} = useApiQuery<Response<any>>(
		["team-user-permissions", teamId],
		isTeamContext && teamId ? `/teams/${teamId}/permissions` : "",
		{
			enabled: isTeamContext && !!teamId && !!userTeamRole,
		}
	);

	// Helper function to process permissions data
	const processPermissionsData = (
		data: any
	): Record<TeamPermission, boolean> => {
		const result = {} as Record<TeamPermission, boolean>;

		if (!data) return result;

		// For the updated detailed format: array of {permission, enabled} objects
		if (
			Array.isArray(data) &&
			data.length > 0 &&
			"permission" in data[0] &&
			"enabled" in data[0]
		) {
			data.forEach((item) => {
				const permKey = item.permission as TeamPermission;
				result[permKey] = Boolean(item.enabled);
			});
			return result;
		}

		// Legacy format handling
		// Check if data is an array of permission names
		if (Array.isArray(data)) {
			// Convert array of permission names to object with enabled=true
			data.forEach((permission) => {
				if (typeof permission === "string") {
					// If it's just the permission name
					result[permission as TeamPermission] = true;
				} else if (
					permission &&
					typeof permission === "object" &&
					"permission" in permission &&
					"enabled" in permission
				) {
					// If it's a permission object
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

	// Update permissions when data changes
	useEffect(() => {
		if (userPermissionsData?.data) {
			const permissions = processPermissionsData(userPermissionsData.data);
			setUserPermissions(permissions);
		}
	}, [userPermissionsData]);

	// Function to refetch permissions
	const refetchPermissions = () => {
		if (isTeamContext && teamId && userTeamRole) {
			refetchUserPermissions();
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
			return true; // Team owners have all permissions
		}

		// Admin users have all permissions by default, unless explicitly set to false
		const membership = teamMemberships.find((m) => m.teamId === teamId);
		if (membership?.role === TeamRole.ADMIN) {
			return userPermissions[permission] !== false; // If undefined or true, return true
		}

		// For other roles, check the specific permission
		return !!userPermissions[permission];
	};

	return (
		<PermissionContext.Provider
			value={{
				checkPermission,
				isLoading: isFetchingPermissions,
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
