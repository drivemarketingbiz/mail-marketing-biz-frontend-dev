"use client";

import React, { useState } from "react";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
import {
	MoreHorizontal,
	Eye,
	UserCog,
	Shield,
	Ban,
	CheckCircle,
	Trash2,
	ArrowUpDown,
} from "lucide-react";
import { format } from "date-fns";

interface PaginatedUsersResponse {
	users: User[];
	total: number;
}

export default function AdminUsersPage() {
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(20);
	const [roleFilter, setRoleFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");

	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [isViewModalOpen, setIsViewModalOpen] = useState(false);
	const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
	const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

	const [newRole, setNewRole] = useState<string>("");
	const [suspendReason, setSuspendReason] = useState("");

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const {
		data: usersData,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedUsersResponse>>(
		["admin-users", page.toString(), limit.toString()],
		`/admin/users?page=${page}&limit=${limit}`
	);

	const updateRoleMutation = useApiMutation(
		(params: { userId: string }) => `/admin/users/${params.userId}/role`,
		"PUT",
		{
			onSuccess: () => {
				toast({ title: "User role updated successfully" });
				refetch();
				setIsRoleModalOpen(false);
				setSelectedUser(null);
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
				setSelectedUser(null);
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
				refetch();
				setIsDeleteConfirmOpen(false);
				setSelectedUser(null);
			},
			onError: (error) => showErrorToast(error),
		}
	);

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

	const handleViewUser = (user: User) => {
		setSelectedUser(user);
		setIsViewModalOpen(true);
	};

	const handleChangeRole = (user: User) => {
		setSelectedUser(user);
		setNewRole(user.globalRole || "user");
		setIsRoleModalOpen(true);
	};

	const handleSuspendUser = (user: User) => {
		setSelectedUser(user);
		setSuspendReason("");
		setIsSuspendModalOpen(true);
	};

	const handleUnsuspendUser = (user: User) => {
		unsuspendUserMutation.mutate({
			params: { userId: user.id },
			body: {},
		});
	};

	const handleDeleteUser = (user: User) => {
		setSelectedUser(user);
		setIsDeleteConfirmOpen(true);
	};

	const handleConfirmRoleChange = () => {
		if (selectedUser && newRole) {
			updateRoleMutation.mutate({
				params: { userId: selectedUser.id },
				body: { globalRole: newRole },
			});
		}
	};

	const handleConfirmSuspend = () => {
		if (selectedUser && suspendReason.trim()) {
			suspendUserMutation.mutate({
				params: { userId: selectedUser.id },
				body: { reason: suspendReason.trim() },
			});
		}
	};

	const handleConfirmDelete = () => {
		if (selectedUser) {
			deleteUserMutation.mutate({
				params: { userId: selectedUser.id },
				body: {},
			});
		}
	};

	const columns: ColumnDef<User>[] = [
		{
			accessorKey: "user",
			header: "User",
			cell: ({ row }) => {
				const user = row.original;
				return (
					<div className="flex items-center space-x-3">
						<Avatar className="h-8 w-8">
							<AvatarImage src={user.picture} alt={formatUserName(user)} />
							<AvatarFallback>{getInitials(user)}</AvatarFallback>
						</Avatar>
						<div>
							<div className="font-medium">{formatUserName(user)}</div>
							<div className="text-sm text-muted-foreground">{user.email}</div>
						</div>
					</div>
				);
			},
		},
		{
			accessorKey: "globalRole",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Role
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const role = row.original.globalRole || "user";
				return (
					<Badge variant={getRoleBadgeVariant(role)} className="capitalize">
						{role.replace("_", " ")}
					</Badge>
				);
			},
		},
		{
			accessorKey: "isSuspended",
			header: "Status",
			cell: ({ row }) => {
				const isSuspended = row.original.isSuspended;
				return (
					<Badge variant={getStatusBadgeVariant(isSuspended)}>
						{isSuspended ? "Suspended" : "Active"}
					</Badge>
				);
			},
		},
		{
			accessorKey: "lastLoginAt",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Last Login
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const lastLogin = row.original.lastLoginAt;
				return (
					<span className="text-sm">
						{lastLogin ? format(new Date(lastLogin), "MMM dd, yyyy") : "Never"}
					</span>
				);
			},
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Created
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const createdAt = row.original.createdAt;
				return (
					<span className="text-sm">
						{format(new Date(createdAt), "MMM dd, yyyy")}
					</span>
				);
			},
		},
		{
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const user = row.original;
				const isSuperAdmin = user.globalRole === "super_admin";
				const isSuspended = user.isSuspended;

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onClick={() => handleViewUser(user)}>
								<Eye className="mr-2 h-4 w-4" />
								View Details
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => handleChangeRole(user)}>
								<UserCog className="mr-2 h-4 w-4" />
								Change Role
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							{isSuspended ? (
								<DropdownMenuItem onClick={() => handleUnsuspendUser(user)}>
									<CheckCircle className="mr-2 h-4 w-4" />
									Unsuspend User
								</DropdownMenuItem>
							) : (
								<DropdownMenuItem
									onClick={() => handleSuspendUser(user)}
									disabled={isSuperAdmin}
								>
									<Ban className="mr-2 h-4 w-4" />
									Suspend User
								</DropdownMenuItem>
							)}
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => handleDeleteUser(user)}
								disabled={isSuperAdmin}
								className="text-red-600"
							>
								<Trash2 className="mr-2 h-4 w-4" />
								Delete User
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={roleFilter} onValueChange={setRoleFilter}>
				<SelectTrigger className="w-[130px]">
					<SelectValue placeholder="Role" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Roles</SelectItem>
					<SelectItem value="user">User</SelectItem>
					<SelectItem value="admin">Admin</SelectItem>
					<SelectItem value="super_admin">Super Admin</SelectItem>
				</SelectContent>
			</Select>
			<Select value={statusFilter} onValueChange={setStatusFilter}>
				<SelectTrigger className="w-[130px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Status</SelectItem>
					<SelectItem value="active">Active</SelectItem>
					<SelectItem value="suspended">Suspended</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	const filteredUsers =
		usersData?.data?.users?.filter((user) => {
			const roleMatch =
				roleFilter === "all" ||
				user.globalRole === roleFilter ||
				(roleFilter === "user" && !user.globalRole);
			const statusMatch =
				statusFilter === "all" ||
				(statusFilter === "active" && !user.isSuspended) ||
				(statusFilter === "suspended" && user.isSuspended);
			return roleMatch && statusMatch;
		}) || [];

	const totalPages = Math.ceil((usersData?.data?.total || 0) / limit);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold">
					All Users ({usersData?.data?.total || 0})
				</h1>
				<p className="text-muted-foreground">
					Manage user accounts, roles, and permissions
				</p>
			</div>

			<DataTable
				columns={columns}
				data={filteredUsers}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isFetching}
				pagination={{
					currentPage: page,
					totalPages,
					onPageChange: setPage,
					pageSize: limit,
					onPageSizeChange: setLimit,
				}}
			/>

			{/* View User Modal */}
			<Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>User Details</DialogTitle>
						<DialogDescription>
							Complete information about{" "}
							{selectedUser && formatUserName(selectedUser)}
						</DialogDescription>
					</DialogHeader>
					{selectedUser && (
						<div className="space-y-4">
							<div className="flex items-center space-x-4">
								<Avatar className="h-16 w-16">
									<AvatarImage
										src={selectedUser.picture}
										alt={formatUserName(selectedUser)}
									/>
									<AvatarFallback>{getInitials(selectedUser)}</AvatarFallback>
								</Avatar>
								<div>
									<h3 className="text-lg font-semibold">
										{formatUserName(selectedUser)}
									</h3>
									<p className="text-muted-foreground">{selectedUser.email}</p>
									<div className="flex items-center space-x-2 mt-1">
										<Badge
											variant={getRoleBadgeVariant(selectedUser.globalRole)}
											className="capitalize"
										>
											{(selectedUser.globalRole || "user").replace("_", " ")}
										</Badge>
										<Badge
											variant={getStatusBadgeVariant(selectedUser.isSuspended)}
										>
											{selectedUser.isSuspended ? "Suspended" : "Active"}
										</Badge>
									</div>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<Label className="text-sm font-medium">Phone Number</Label>
									<p className="text-sm text-muted-foreground">
										{selectedUser.phoneNumber || "Not provided"}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium">Timezone</Label>
									<p className="text-sm text-muted-foreground">
										{selectedUser.timezone}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium">Created</Label>
									<p className="text-sm text-muted-foreground">
										{format(new Date(selectedUser.createdAt), "PPP")}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium">Last Login</Label>
									<p className="text-sm text-muted-foreground">
										{selectedUser.lastLoginAt
											? format(new Date(selectedUser.lastLoginAt), "PPP")
											: "Never"}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium">Email Verified</Label>
									<p className="text-sm text-muted-foreground">
										{selectedUser.emailVerifiedAt
											? format(new Date(selectedUser.emailVerifiedAt), "PPP")
											: "Not verified"}
									</p>
								</div>
								<div>
									<Label className="text-sm font-medium">
										SMS Notifications
									</Label>
									<p className="text-sm text-muted-foreground">
										{selectedUser.receiveLeadSmsNotifications
											? "Enabled"
											: "Disabled"}
									</p>
								</div>
							</div>

							{selectedUser.isSuspended && (
								<div className="bg-red-50 border border-red-200 rounded-lg p-4">
									<div className="flex items-center space-x-2">
										<Ban className="h-4 w-4 text-red-600" />
										<span className="font-medium text-red-900">
											Account Suspended
										</span>
									</div>
									<div className="mt-2 space-y-1">
										<p className="text-sm text-red-700">
											<strong>Suspended on:</strong>{" "}
											{selectedUser.suspendedAt
												? format(new Date(selectedUser.suspendedAt), "PPP")
												: "Unknown"}
										</p>
										{selectedUser.suspendedReason && (
											<p className="text-sm text-red-700">
												<strong>Reason:</strong> {selectedUser.suspendedReason}
											</p>
										)}
									</div>
								</div>
							)}

							{selectedUser.activeTeam && (
								<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
									<div className="flex items-center space-x-2">
										<Shield className="h-4 w-4 text-blue-600" />
										<span className="font-medium text-blue-900">
											Active Team
										</span>
									</div>
									<div className="mt-2 space-y-1">
										<p className="text-sm text-blue-700">
											<strong>Team:</strong> {selectedUser.activeTeam.name}
										</p>
										<p className="text-sm text-blue-700">
											<strong>Role:</strong> {selectedUser.activeTeam.role}
										</p>
										<p className="text-sm text-blue-700">
											<strong>Owner:</strong>{" "}
											{selectedUser.activeTeam.isOwner ? "Yes" : "No"}
										</p>
									</div>
								</div>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>

			<Dialog open={isRoleModalOpen} onOpenChange={setIsRoleModalOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Change User Role</DialogTitle>
						<DialogDescription>
							Update the global role for{" "}
							{selectedUser && formatUserName(selectedUser)}
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="role">Global Role</Label>
							<Select value={newRole} onValueChange={setNewRole}>
								<SelectTrigger>
									<SelectValue placeholder="Select a role" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="user">User</SelectItem>
									<SelectItem value="admin">Admin</SelectItem>
									<SelectItem value="super_admin">Super Admin</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
					<DialogFooter>
						<Button variant="outline" onClick={() => setIsRoleModalOpen(false)}>
							Cancel
						</Button>
						<Button
							onClick={handleConfirmRoleChange}
							disabled={updateRoleMutation.isPending}
						>
							{updateRoleMutation.isPending ? "Updating..." : "Update Role"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<Dialog open={isSuspendModalOpen} onOpenChange={setIsSuspendModalOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Suspend User</DialogTitle>
						<DialogDescription>
							Suspend {selectedUser && formatUserName(selectedUser)} and provide
							a reason
						</DialogDescription>
					</DialogHeader>
					<div className="space-y-4">
						<div>
							<Label htmlFor="reason">Suspension Reason</Label>
							<Textarea
								id="reason"
								placeholder="Enter the reason for suspension..."
								value={suspendReason}
								onChange={(e) => setSuspendReason(e.target.value)}
								rows={3}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsSuspendModalOpen(false)}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleConfirmSuspend}
							disabled={suspendUserMutation.isPending || !suspendReason.trim()}
						>
							{suspendUserMutation.isPending ? "Suspending..." : "Suspend User"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<AlertDialog
				open={isDeleteConfirmOpen}
				onOpenChange={setIsDeleteConfirmOpen}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete{" "}
							{selectedUser && formatUserName(selectedUser)}&apos;s account and
							remove all of their data from our servers.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleConfirmDelete}
							disabled={deleteUserMutation.isPending}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							{deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
