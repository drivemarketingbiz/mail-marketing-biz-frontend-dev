"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
import { Button } from "@/components/ui/button";
import {
	ArrowLeft,
	UserCog,
	CheckCircle,
	Ban,
	Trash2,
	AlertTriangle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Import components
import { UserProfileCard } from "./_components/user-profile-card";
import { UserAccountStatusCard } from "./_components/user-account-status-card";
import { UserActiveTeamCard } from "./_components/user-active-team-card";
import { UserAccountDetailsCard } from "./_components/user-account-details-card";
import { UserSubscriptionCard } from "./_components/user-subscription-card";
import { UserSecurityCard } from "./_components/user-security-card";
import { UserSsoLinkCard } from "./_components/user-sso-link-card";
import { UserAdditionalInfoCard } from "./_components/user-additional-info-card";
import { UserActionModals } from "./_components/user-action-modals";

export default function UserDetailsPage() {
	const params = useParams();
	const router = useRouter();
	const userId = params.id as string;

	// Modal states
	const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
	const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

	// Form states
	const [newRole, setNewRole] = useState<string>("");
	const [suspendReason, setSuspendReason] = useState("");

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Fetch user data
	const {
		data: userData,
		isFetching,
		refetch,
	} = useApiQuery<Response<User>>(
		["admin-user", userId],
		userId ? `/admin/users/${userId}` : null
	);

	// Mutations
	const updateRoleMutation = useApiMutation(
		(params: { userId: string }) => `/admin/users/${params.userId}/role`,
		"PUT",
		{
			onSuccess: () => {
				toast({ title: "User role updated successfully" });
				refetch();
				setIsRoleModalOpen(false);
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const suspendUserMutation = useApiMutation(
		(params: { userId: string }) => `/admin/users/${params.userId}/suspend`,
		"POST",
		{
			onSuccess: () => {
				toast({ title: "User suspended successfully" });
				refetch();
				setIsSuspendModalOpen(false);
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const unsuspendUserMutation = useApiMutation(
		(params: { userId: string }) => `/admin/users/${params.userId}/unsuspend`,
		"POST",
		{
			onSuccess: () => {
				toast({ title: "User unsuspended successfully" });
				refetch();
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const deleteUserMutation = useApiMutation(
		(params: { userId: string }) => `/admin/users/${params.userId}`,
		"DELETE",
		{
			onSuccess: () => {
				toast({ title: "User deleted successfully" });
				router.push("/admin/users");
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const user = userData?.data;

	// Helper functions
	const getRoleBadgeVariant = (role?: string) => {
		switch (role) {
			case "super_admin":
				return "destructive";
			case "admin":
				return "default";
			default:
				return "secondary";
		}
	};

	const getStatusBadgeVariant = (isSuspended?: boolean) => {
		return isSuspended ? "destructive" : "default";
	};

	const formatUserName = (user: User) => {
		return `${user.firstName} ${user.lastName || ""}`.trim();
	};

	const getInitials = (user: User) => {
		const firstName = user.firstName?.[0] || "";
		const lastName = user.lastName?.[0] || "";
		return `${firstName}${lastName}`.toUpperCase();
	};

	// Actions
	const handleChangeRole = () => {
		if (user) {
			setNewRole(user.globalRole || "user");
			setIsRoleModalOpen(true);
		}
	};

	const handleSuspendUser = () => {
		setSuspendReason("");
		setIsSuspendModalOpen(true);
	};

	const handleUnsuspendUser = () => {
		if (user) {
			unsuspendUserMutation.mutate({
				params: { userId: user.id },
				body: {},
			});
		}
	};

	const handleDeleteUser = () => {
		setIsDeleteConfirmOpen(true);
	};

	const handleConfirmRoleChange = () => {
		if (user && newRole) {
			updateRoleMutation.mutate({
				params: { userId: user.id },
				body: { globalRole: newRole },
			});
		}
	};

	const handleConfirmSuspend = () => {
		if (user && suspendReason.trim()) {
			suspendUserMutation.mutate({
				params: { userId: user.id },
				body: { reason: suspendReason.trim() },
			});
		}
	};

	const handleConfirmDelete = () => {
		if (user) {
			deleteUserMutation.mutate({
				params: { userId: user.id },
				body: {},
			});
		}
	};

	if (isFetching) {
		return (
			<div className="space-y-6">
				<div className="flex items-center space-x-4">
					<Skeleton className="h-8 w-8" />
					<Skeleton className="h-8 w-32" />
				</div>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<Skeleton className="h-96 col-span-1" />
					<Skeleton className="h-96 col-span-2" />
				</div>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
				<AlertTriangle className="h-12 w-12 text-muted-foreground" />
				<h2 className="text-xl font-semibold">User not found</h2>
				<p className="text-muted-foreground">
					The user you're looking for doesn't exist or has been deleted.
				</p>
				<Button onClick={() => router.push("/admin/users")}>
					Back to Users
				</Button>
			</div>
		);
	}

	const isSuperAdmin = user.globalRole === "super_admin";
	const isSuspended = user.isSuspended;

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center space-x-4">
					<Button
						variant="ghost"
						onClick={() => router.push("/admin/users")}
						icon={<ArrowLeft className="h-4 w-4" />}
					>
						Back to Users
					</Button>
				</div>
				<div className="flex items-center space-x-2">
					<Button
						variant="outline"
						onClick={handleChangeRole}
						icon={<UserCog className="h-4 w-4" />}
					>
						Change Role
					</Button>
					{isSuspended ? (
						<Button
							variant="outline"
							onClick={handleUnsuspendUser}
							icon={<CheckCircle className="h-4 w-4" />}
						>
							Unsuspend
						</Button>
					) : (
						<Button
							variant="outline"
							onClick={handleSuspendUser}
							disabled={isSuperAdmin}
							icon={<Ban className="h-4 w-4" />}
						>
							Suspend
						</Button>
					)}
					<Button
						variant="destructive"
						onClick={handleDeleteUser}
						disabled={isSuperAdmin}
						icon={<Trash2 className="h-4 w-4" />}
					>
						Delete User
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				<div className="space-y-6">
					<UserProfileCard
						user={user}
						getRoleBadgeVariant={getRoleBadgeVariant}
						getStatusBadgeVariant={getStatusBadgeVariant}
						formatUserName={formatUserName}
						getInitials={getInitials}
					/>

					<UserAccountStatusCard user={user} />

					<UserActiveTeamCard user={user} />
				</div>

				<div className="lg:col-span-2 space-y-6">
					<UserAccountDetailsCard user={user} />

					<UserSubscriptionCard user={user} />

					<UserSecurityCard
						user={user}
						getRoleBadgeVariant={getRoleBadgeVariant}
						getStatusBadgeVariant={getStatusBadgeVariant}
					/>

					<UserSsoLinkCard user={user} />

					<UserAdditionalInfoCard
						user={user}
						formatUserName={formatUserName}
						getInitials={getInitials}
					/>
				</div>
			</div>

			<UserActionModals
				user={user}
				isRoleModalOpen={isRoleModalOpen}
				setIsRoleModalOpen={setIsRoleModalOpen}
				isSuspendModalOpen={isSuspendModalOpen}
				setIsSuspendModalOpen={setIsSuspendModalOpen}
				isDeleteConfirmOpen={isDeleteConfirmOpen}
				setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
				newRole={newRole}
				setNewRole={setNewRole}
				suspendReason={suspendReason}
				setSuspendReason={setSuspendReason}
				updateRoleMutation={updateRoleMutation}
				suspendUserMutation={suspendUserMutation}
				deleteUserMutation={deleteUserMutation}
				handleConfirmRoleChange={handleConfirmRoleChange}
				handleConfirmSuspend={handleConfirmSuspend}
				handleConfirmDelete={handleConfirmDelete}
				formatUserName={formatUserName}
			/>
		</div>
	);
}
