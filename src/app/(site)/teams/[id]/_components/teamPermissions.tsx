"use client";

import { useState, useEffect } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	TeamRole,
	TeamPermission,
	TeamRolePermission,
} from "@/interfaces/team";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TeamPermissionsProps {
	teamId: string;
	isOwner: boolean;
	isAdmin: boolean;
}

export function TeamPermissions({
	teamId,
	isOwner,
	isAdmin,
}: TeamPermissionsProps) {
	const [permissionsMap, setPermissionsMap] = useState<
		Record<TeamRole, Record<TeamPermission, boolean>>
	>({
		[TeamRole.ADMIN]: {} as Record<TeamPermission, boolean>,
		[TeamRole.MEMBER]: {} as Record<TeamPermission, boolean>,
		[TeamRole.VIEWER]: {} as Record<TeamPermission, boolean>,
	});
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [updatingRoles, setUpdatingRoles] = useState<Record<TeamRole, boolean>>(
		{
			[TeamRole.ADMIN]: false,
			[TeamRole.MEMBER]: false,
			[TeamRole.VIEWER]: false,
		}
	);

	// Fetch permissions for all roles
	const {
		data: adminPermissionsData,
		isFetching: isFetchingAdmin,
		refetch: refetchAdmin,
	} = useApiQuery<Response<TeamRolePermission[]>>(
		["team-permissions", teamId, TeamRole.ADMIN],
		`/teams/${teamId}/permissions/roles/${TeamRole.ADMIN}`,
		{
			enabled: isOwner || isAdmin,
		}
	);

	const {
		data: memberPermissionsData,
		isFetching: isFetchingMember,
		refetch: refetchMember,
	} = useApiQuery<Response<TeamRolePermission[]>>(
		["team-permissions", teamId, TeamRole.MEMBER],
		`/teams/${teamId}/permissions/roles/${TeamRole.MEMBER}`,
		{
			enabled: isOwner || isAdmin,
		}
	);

	const {
		data: viewerPermissionsData,
		isFetching: isFetchingViewer,
		refetch: refetchViewer,
	} = useApiQuery<Response<TeamRolePermission[]>>(
		["team-permissions", teamId, TeamRole.VIEWER],
		`/teams/${teamId}/permissions/roles/${TeamRole.VIEWER}`,
		{
			enabled: isOwner || isAdmin,
		}
	);

	// Setup mutation for updating permissions
	const updateAdminPermissionsMutation = useApiMutation<
		Response<TeamRolePermission[]>,
		{ permissions: { permission: TeamPermission; enabled: boolean }[] }
	>(`/teams/${teamId}/permissions/roles/${TeamRole.ADMIN}`, "POST");

	const updateMemberPermissionsMutation = useApiMutation<
		Response<TeamRolePermission[]>,
		{ permissions: { permission: TeamPermission; enabled: boolean }[] }
	>(`/teams/${teamId}/permissions/roles/${TeamRole.MEMBER}`, "POST");

	const updateViewerPermissionsMutation = useApiMutation<
		Response<TeamRolePermission[]>,
		{ permissions: { permission: TeamPermission; enabled: boolean }[] }
	>(`/teams/${teamId}/permissions/roles/${TeamRole.VIEWER}`, "POST");

	// Helper function to safely process permissions data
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

	// Update permissions state when data changes
	useEffect(() => {
		if (adminPermissionsData?.data) {
			const adminPerms = processPermissionsData(adminPermissionsData.data);
			setPermissionsMap((prev) => ({
				...prev,
				[TeamRole.ADMIN]: adminPerms,
			}));
		}
	}, [adminPermissionsData]);

	useEffect(() => {
		if (memberPermissionsData?.data) {
			const memberPerms = processPermissionsData(memberPermissionsData.data);
			setPermissionsMap((prev) => ({
				...prev,
				[TeamRole.MEMBER]: memberPerms,
			}));
		}
	}, [memberPermissionsData]);

	useEffect(() => {
		if (viewerPermissionsData?.data) {
			const viewerPerms = processPermissionsData(viewerPermissionsData.data);
			setPermissionsMap((prev) => ({
				...prev,
				[TeamRole.VIEWER]: viewerPerms,
			}));
		}
	}, [viewerPermissionsData]);

	// Handle permission toggle
	const handleTogglePermission = (
		role: TeamRole,
		permission: TeamPermission
	) => {
		setPermissionsMap((prev) => ({
			...prev,
			[role]: {
				...prev[role],
				[permission]: !prev[role][permission],
			},
		}));
	};

	// Handle save permissions
	const handleSavePermissions = async (role: TeamRole) => {
		// Create a unique set of permissions to avoid duplicates
		const permissionsArray = Object.entries(permissionsMap[role]).map(
			([permission, enabled]) => ({
				permission: permission as TeamPermission,
				enabled,
			})
		);

		// Ensure no duplicates by using a map of permission names
		const uniquePermissions = permissionsArray.reduce(
			(
				acc: {
					[key: string]: { permission: TeamPermission; enabled: boolean };
				},
				curr
			) => {
				acc[curr.permission] = curr;
				return acc;
			},
			{}
		);

		const finalPermissionsArray = Object.values(uniquePermissions);

		setUpdatingRoles((prev) => ({ ...prev, [role]: true }));

		try {
			const requestData = {
				params: {},
				body: { permissions: finalPermissionsArray },
			};

			if (role === TeamRole.ADMIN) {
				await updateAdminPermissionsMutation.mutateAsync(requestData);
				refetchAdmin();
			} else if (role === TeamRole.MEMBER) {
				await updateMemberPermissionsMutation.mutateAsync(requestData);
				refetchMember();
			} else if (role === TeamRole.VIEWER) {
				await updateViewerPermissionsMutation.mutateAsync(requestData);
				refetchViewer();
			}

			toast({
				title: "Permissions updated",
				description: `The ${role} permissions have been updated successfully.`,
			});
		} catch (error) {
			showErrorToast(error);
		} finally {
			setUpdatingRoles((prev) => ({ ...prev, [role]: false }));
		}
	};

	// Group permissions by category
	const permissionCategories = {
		"Team Management": [
			TeamPermission.MANAGE_TEAM_SETTINGS,
			TeamPermission.INVITE_MEMBERS,
			TeamPermission.REMOVE_MEMBERS,
			TeamPermission.MANAGE_MEMBER_ROLES,
		],
		"Data Collection": [
			// Scraping
			TeamPermission.VIEW_SCRAPING,
			TeamPermission.CREATE_SCRAPING,
			TeamPermission.EDIT_SCRAPING,
			TeamPermission.DELETE_SCRAPING,
			// Contacts
			TeamPermission.VIEW_CONTACTS,
			TeamPermission.CREATE_CONTACTS,
			TeamPermission.EDIT_CONTACTS,
			TeamPermission.DELETE_CONTACTS,
			// Lead Forms
			TeamPermission.VIEW_LEAD_FORMS,
			TeamPermission.CREATE_LEAD_FORMS,
			TeamPermission.EDIT_LEAD_FORMS,
			TeamPermission.DELETE_LEAD_FORMS,
			// Meetings
			TeamPermission.VIEW_MEETINGS,
			TeamPermission.CREATE_MEETINGS,
			TeamPermission.EDIT_MEETINGS,
			TeamPermission.DELETE_MEETINGS,
			// Conversations
			TeamPermission.VIEW_CONVERSATIONS,
			TeamPermission.CREATE_CONVERSATIONS,
			TeamPermission.EDIT_CONVERSATIONS,
			TeamPermission.DELETE_CONVERSATIONS,
		],
		"Email Operations": [
			// Email Verification
			TeamPermission.VIEW_EMAIL_VERIFICATION,
			TeamPermission.CREATE_EMAIL_VERIFICATION,
			TeamPermission.EDIT_EMAIL_VERIFICATION,
			TeamPermission.DELETE_EMAIL_VERIFICATION,
			// Email Campaigns
			TeamPermission.VIEW_EMAIL_CAMPAIGNS,
			TeamPermission.CREATE_EMAIL_CAMPAIGNS,
			TeamPermission.EDIT_EMAIL_CAMPAIGNS,
			TeamPermission.DELETE_EMAIL_CAMPAIGNS,
			// Connect Email
			TeamPermission.VIEW_CONNECT_EMAIL,
			TeamPermission.CREATE_CONNECT_EMAIL,
			TeamPermission.EDIT_CONNECT_EMAIL,
			TeamPermission.DELETE_CONNECT_EMAIL,
			// Warmup Email
			TeamPermission.VIEW_WARMUP_EMAIL,
			TeamPermission.CREATE_WARMUP_EMAIL,
			TeamPermission.EDIT_WARMUP_EMAIL,
			TeamPermission.DELETE_WARMUP_EMAIL,
		],
		System: [TeamPermission.VIEW_SETTINGS, TeamPermission.EDIT_SETTINGS],
	};

	// Format permission name for display
	const formatPermissionName = (permission: string) => {
		return permission.replace(/_/g, " ").replace(/\w\S*/g, (txt) => {
			return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
		});
	};

	if (!isOwner && !isAdmin) {
		return (
			<Card>
				<CardContent className="pt-6">
					<p>You do not have permission to manage team permissions.</p>
				</CardContent>
			</Card>
		);
	}

	const isLoading = isFetchingAdmin || isFetchingMember || isFetchingViewer;

	return (
		<Card>
			<CardContent className="pt-6">
				{isLoading ? (
					<div className="flex justify-center py-8">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
					</div>
				) : (
					<div className="space-y-8">
						{/* Role headers */}
						<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
							<div className="hidden md:block">
								<h3 className="text-lg font-medium">Permissions</h3>
							</div>
							<div className="text-center">
								<Badge variant="default" className="px-3 py-1 text-sm">
									Admin
								</Badge>
							</div>
							<div className="text-center">
								<Badge variant="secondary" className="px-3 py-1 text-sm">
									Member
								</Badge>
							</div>
							<div className="text-center">
								<Badge variant="outline" className="px-3 py-1 text-sm">
									Viewer
								</Badge>
							</div>
						</div>

						{/* Permission categories */}
						{Object.entries(permissionCategories).map(
							([category, categoryPermissions]) => (
								<div key={category} className="space-y-4">
									<h3 className="text-lg font-medium border-b pb-2">
										{category}
									</h3>

									{categoryPermissions.map((permission) => (
										<div
											key={permission}
											className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center py-2"
										>
											<div className="text-sm font-medium">
												{formatPermissionName(permission)}
											</div>

											{/* Admin permissions */}
											<div className="flex justify-center">
												<Switch
													checked={
														permissionsMap[TeamRole.ADMIN][permission] || false
													}
													onCheckedChange={() =>
														handleTogglePermission(TeamRole.ADMIN, permission)
													}
													disabled={!isOwner}
												/>
											</div>

											{/* Member permissions */}
											<div className="flex justify-center">
												<Switch
													checked={
														permissionsMap[TeamRole.MEMBER][permission] || false
													}
													onCheckedChange={() =>
														handleTogglePermission(TeamRole.MEMBER, permission)
													}
												/>
											</div>

											{/* Viewer permissions */}
											<div className="flex justify-center">
												<Switch
													checked={
														permissionsMap[TeamRole.VIEWER][permission] || false
													}
													onCheckedChange={() =>
														handleTogglePermission(TeamRole.VIEWER, permission)
													}
												/>
											</div>
										</div>
									))}
								</div>
							)
						)}

						{/* Save buttons */}
						<div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
							<div className="hidden md:block"></div>
							<div className="flex justify-center">
								<Button
									onClick={() => handleSavePermissions(TeamRole.ADMIN)}
									disabled={updatingRoles[TeamRole.ADMIN] || !isOwner}
									size="sm"
								>
									{updatingRoles[TeamRole.ADMIN] && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									Save Admin
								</Button>
							</div>
							<div className="flex justify-center">
								<Button
									onClick={() => handleSavePermissions(TeamRole.MEMBER)}
									disabled={updatingRoles[TeamRole.MEMBER]}
									size="sm"
								>
									{updatingRoles[TeamRole.MEMBER] && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									Save Member
								</Button>
							</div>
							<div className="flex justify-center">
								<Button
									onClick={() => handleSavePermissions(TeamRole.VIEWER)}
									disabled={updatingRoles[TeamRole.VIEWER]}
									size="sm"
								>
									{updatingRoles[TeamRole.VIEWER] && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									Save Viewer
								</Button>
							</div>
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
