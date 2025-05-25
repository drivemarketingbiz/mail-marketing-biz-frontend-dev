"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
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
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(20);
	const [roleFilter, setRoleFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");

	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
	const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
	const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

	const [newRole, setNewRole] = useState<string>("");
	const [suspendReason, setSuspendReason] = useState("");

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Debounce search query
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(timer);
	}, [searchQuery]);

	// Reset to page 1 when search changes
	useEffect(() => {
		setPage(1);
	}, [debouncedSearch]);

	// Build query parameters
	const queryParams = useMemo(() => {
		const params = new URLSearchParams({
			page: page.toString(),
			limit: limit.toString(),
		});

		if (debouncedSearch.trim()) {
			params.set("search", debouncedSearch.trim());
		}

		return params.toString();
	}, [page, limit, debouncedSearch]);

	const {
		data: usersData,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedUsersResponse>>(
		["admin-users", queryParams],
		`/admin/users?${queryParams}`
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
		router.push(`/admin/users/${user.id}`);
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

	// Use users directly from API since filtering is now done on the server
	const users = usersData?.data?.users || [];

	// Apply only role and status filters on the client side (these are small filter sets)
	const filteredUsers = users.filter((user) => {
		const roleMatch =
			roleFilter === "all" ||
			user.globalRole === roleFilter ||
			(roleFilter === "user" && !user.globalRole);
		const statusMatch =
			statusFilter === "all" ||
			(statusFilter === "active" && !user.isSuspended) ||
			(statusFilter === "suspended" && user.isSuspended);
		return roleMatch && statusMatch;
	});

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
				searchProps={{
					value: searchQuery,
					onChange: setSearchQuery,
					placeholder: "Search users by name or email...",
				}}
			/>

			{/* Change Role Modal */}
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

			{/* Suspend User Modal */}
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

			{/* Delete User Confirmation */}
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
