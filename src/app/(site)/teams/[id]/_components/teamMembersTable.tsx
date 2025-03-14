"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/dataTable";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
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
import { MoreHorizontal, PlusCircle, Search, UserPlus } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	InviteTeamMemberDto,
	TeamMember,
	TeamRole,
	UpdateTeamMemberDto,
} from "@/interfaces/team";
import { useForm } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";

interface TeamMembersTableProps {
	teamId: string;
}

export function TeamMembersTable({ teamId }: TeamMembersTableProps) {
	const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null);
	const [memberToEdit, setMemberToEdit] = useState<TeamMember | null>(null);
	const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const inviteForm = useForm<InviteTeamMemberDto>();
	const updateForm = useForm<UpdateTeamMemberDto>();

	const {
		data: membersData,
		isFetching,
		refetch,
	} = useApiQuery<Response<TeamMember[]>>(
		["team-members", teamId],
		`/teams/${teamId}/members`
	);

	const { data: teamData, isFetching: isTeamFetching } = useApiQuery<
		Response<any>
	>(["team", teamId], `/teams/${teamId}`);

	const { mutate: removeTeamMemberMutate, isPending: isRemoving } =
		useApiMutation<Response<void>, void, { teamId: string; memberId: string }>(
			(params) => `/teams/${params.teamId}/members/${params.memberId}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Team member removed",
						description: "The team member has been removed successfully.",
					});
					setMemberToRemove(null);
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const { mutate: updateTeamMemberMutate, isPending: isUpdating } =
		useApiMutation<
			Response<TeamMember>,
			UpdateTeamMemberDto,
			{ teamId: string; memberId: string }
		>(
			(params) => `/teams/${params.teamId}/members/${params.memberId}`,
			"PATCH",
			{
				onSuccess: () => {
					toast({
						title: "Team member updated",
						description: "The team member role has been updated successfully.",
					});
					setMemberToEdit(null);
					updateForm.reset();
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const { mutate: inviteTeamMemberMutate, isPending: isInviting } =
		useApiMutation<
			Response<TeamMember>,
			InviteTeamMemberDto,
			{ teamId: string }
		>((params) => `/teams/${params.teamId}/members/invite`, "POST", {
			onSuccess: () => {
				toast({
					title: "Invitation sent",
					description: "The team invitation has been sent successfully.",
				});
				setIsInviteDialogOpen(false);
				inviteForm.reset();
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const handleRemoveConfirm = () => {
		if (!memberToRemove) return;

		removeTeamMemberMutate({
			params: { teamId, memberId: memberToRemove.id },
			body: undefined,
		});
	};

	const onUpdateMember = (data: UpdateTeamMemberDto) => {
		if (!memberToEdit) return;

		updateTeamMemberMutate({
			params: { teamId, memberId: memberToEdit.id },
			body: data,
		});
	};

	const onInviteMember = (data: InviteTeamMemberDto) => {
		inviteTeamMemberMutate({
			params: { teamId },
			body: data,
		});
	};

	const isOwner = teamData?.data?.ownerId === teamData?.data?.owner?.id;
	const isAdmin = teamData?.data?.members?.some(
		(member: TeamMember) => member.role === TeamRole.ADMIN && member.isActive
	);
	const canManageMembers = isOwner || isAdmin;

	const columns: ColumnDef<TeamMember>[] = [
		{
			accessorKey: "user.firstName",
			header: "Name",
			cell: ({ row }) => {
				const member = row.original;
				const user = member.user;
				const name = user
					? `${user.firstName} ${user.lastName || ""}`.trim()
					: member.invitationEmail || "Unknown";

				return (
					<div className="flex flex-col">
						<span className="font-medium">{name}</span>
						{!member.isActive && member.invitationEmail && (
							<span className="text-xs text-muted-foreground">
								Pending invitation
							</span>
						)}
					</div>
				);
			},
		},
		{
			accessorKey: "user.email",
			header: "Email",
			cell: ({ row }) => {
				const member = row.original;
				return (
					<span>
						{member.user?.email || member.invitationEmail || "Unknown"}
					</span>
				);
			},
		},
		{
			accessorKey: "role",
			header: "Role",
			cell: ({ row }) => {
				const role = row.original.role;
				return (
					<Badge
						variant={
							role === "admin"
								? "default"
								: role === "member"
								? "secondary"
								: "outline"
						}
					>
						{role}
					</Badge>
				);
			},
		},
		{
			accessorKey: "isActive",
			header: "Status",
			cell: ({ row }) => {
				const member = row.original;
				return (
					<Badge variant={member.isActive ? "default" : "secondary"}>
						{member.isActive ? "Active" : "Pending"}
					</Badge>
				);
			},
		},
		{
			accessorKey: "createdAt",
			header: "Joined",
			cell: ({ row }) => {
				const date = row.original.createdAt;
				return (
					<span>
						{date ? format(new Date(date), "MMM d, yyyy") : "Unknown"}
					</span>
				);
			},
		},
		{
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const member = row.original;
				const isTeamOwner = member.userId === teamData?.data?.ownerId;
				const isCurrentUser = member.userId === teamData?.data?.currentUserId;

				// Don't show actions for team owner or if user doesn't have permission
				if (isTeamOwner || !canManageMembers) return null;

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<span className="sr-only">Open menu</span>
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuItem
								onClick={() => {
									setMemberToEdit(member);
									updateForm.reset({ role: member.role });
								}}
							>
								Change Role
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							{!isCurrentUser && (
								<DropdownMenuItem
									onClick={() => setMemberToRemove(member)}
									className="text-destructive"
								>
									Remove
								</DropdownMenuItem>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const searchFilter = (
		<div className="flex items-center border rounded-md px-3 py-1">
			<Search className="h-4 w-4 mr-2 opacity-50" />
			<Input
				placeholder="Search members..."
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				className="border-0 p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
			/>
		</div>
	);

	return (
		<>
			<div className="w-full">
				<div className="flex justify-between items-center mb-4">
					<h2 className="text-xl font-semibold">Team Members</h2>
					{canManageMembers && (
						<Dialog
							open={isInviteDialogOpen}
							onOpenChange={setIsInviteDialogOpen}
						>
							<DialogTrigger asChild>
								<Button>
									<UserPlus className="mr-2 h-4 w-4" />
									Invite Member
								</Button>
							</DialogTrigger>
							<DialogContent>
								<DialogHeader>
									<DialogTitle>Invite Team Member</DialogTitle>
								</DialogHeader>
								<form
									onSubmit={inviteForm.handleSubmit(onInviteMember)}
									className="space-y-4 mt-4"
								>
									<div className="space-y-2">
										<Label htmlFor="email">Email Address</Label>
										<Input
											id="email"
											type="email"
											placeholder="Enter email address"
											{...inviteForm.register("email", {
												required: "Email is required",
												pattern: {
													value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
													message: "Invalid email address",
												},
											})}
										/>
										{inviteForm.formState.errors.email && (
											<p className="text-sm text-destructive">
												{inviteForm.formState.errors.email.message}
											</p>
										)}
									</div>
									<div className="space-y-2">
										<Label htmlFor="role">Role</Label>
										<Select
											defaultValue={TeamRole.MEMBER}
											onValueChange={(value) =>
												inviteForm.setValue("role", value as TeamRole)
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select a role" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value={TeamRole.ADMIN}>Admin</SelectItem>
												<SelectItem value={TeamRole.MEMBER}>Member</SelectItem>
												<SelectItem value={TeamRole.VIEWER}>Viewer</SelectItem>
											</SelectContent>
										</Select>
										<p className="text-xs text-muted-foreground mt-1">
											Admins can manage team members and settings. Members can
											access all team resources. Viewers have read-only access.
										</p>
									</div>
									<div className="flex justify-end gap-2">
										<Button
											type="button"
											variant="outline"
											onClick={() => {
												setIsInviteDialogOpen(false);
												inviteForm.reset();
											}}
										>
											Cancel
										</Button>
										<Button type="submit" disabled={isInviting}>
											Send Invitation
										</Button>
									</div>
								</form>
							</DialogContent>
						</Dialog>
					)}
				</div>

				<DataTable
					columns={columns}
					data={membersData?.data || []}
					loading={isFetching}
					filterComponent={searchFilter}
					refresh={refetch}
					title="Team Members"
				/>
			</div>

			<AlertDialog
				open={!!memberToRemove}
				onOpenChange={(open) => !open && setMemberToRemove(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This will remove{" "}
							{memberToRemove?.user?.firstName ||
								memberToRemove?.invitationEmail}{" "}
							from the team.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleRemoveConfirm}
							disabled={isRemoving}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							Remove
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<Dialog
				open={!!memberToEdit}
				onOpenChange={(open) => !open && setMemberToEdit(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Change Role</DialogTitle>
					</DialogHeader>
					<form
						onSubmit={updateForm.handleSubmit(onUpdateMember)}
						className="space-y-4 mt-4"
					>
						<div>
							<p className="mb-2">
								Changing role for:{" "}
								<span className="font-medium">
									{memberToEdit?.user?.firstName ||
										memberToEdit?.invitationEmail}
								</span>
							</p>
							<div className="space-y-2">
								<Label htmlFor="role">Role</Label>
								<Select
									defaultValue={memberToEdit?.role}
									onValueChange={(value) =>
										updateForm.setValue("role", value as TeamRole)
									}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select a role" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value={TeamRole.ADMIN}>Admin</SelectItem>
										<SelectItem value={TeamRole.MEMBER}>Member</SelectItem>
										<SelectItem value={TeamRole.VIEWER}>Viewer</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setMemberToEdit(null);
									updateForm.reset();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isUpdating}>
								Update Role
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		</>
	);
}
