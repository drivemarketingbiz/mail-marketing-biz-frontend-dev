"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/dataTable";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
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
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { CreateTeamDto, TeamSummary } from "@/interfaces/team";
import { useForm } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { PermissionButton } from "@/components/permissionButton";
import { PermissionMenuItem } from "@/components/permissionMenuItem";
import { PermissionContainer } from "@/components/permissionContainer";
import { PermissionPlaceholder } from "@/components/permissionPlaceholder";
import { TeamPermission } from "@/interfaces/team";
import { ShieldIcon } from "lucide-react";

export function TeamsTable() {
	const [teamToDelete, setTeamToDelete] = useState<TeamSummary | null>(null);
	const [editingTeam, setEditingTeam] = useState<TeamSummary | null>(null);
	const [newName, setNewName] = useState("");
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [newlyCreatedTeam, setNewlyCreatedTeam] = useState<TeamSummary | null>(
		null
	);
	const [showAddMemberPrompt, setShowAddMemberPrompt] = useState(false);
	const [inviteEmail, setInviteEmail] = useState("");
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isValid, isDirty },
		watch,
	} = useForm<CreateTeamDto>({
		mode: "onChange",
		defaultValues: {
			name: "",
			description: "",
		},
	});

	const {
		data: teamsSummary,
		isFetching,
		refetch,
	} = useApiQuery<Response<TeamSummary[]>>(["teams-summary"], "/teams");

	const { mutate: deleteTeamMutate, isPending: isDeleting } = useApiMutation<
		Response<void>,
		void,
		{ id: string }
	>((params) => `/teams/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Team deleted",
				description: "The team has been deleted successfully.",
			});
			setTeamToDelete(null);
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: updateTeamMutate, isPending: isUpdating } = useApiMutation<
		Response<TeamSummary>,
		{ name: string },
		{ id: string }
	>((params) => `/teams/${params.id}`, "PATCH", {
		onSuccess: () => {
			toast({
				title: "Team updated",
				description: "The team has been updated successfully.",
			});
			setEditingTeam(null);
			setNewName("");
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: createTeamMutate, isPending: isCreating } = useApiMutation<
		Response<TeamSummary>,
		CreateTeamDto,
		{}
	>(() => `/teams`, "POST", {
		onSuccess: (response) => {
			toast({
				title: "Team created",
				description: "The team has been created successfully.",
			});
			setIsCreateDialogOpen(false);
			reset();
			refetch();

			// Store the newly created team and show the add member prompt
			setNewlyCreatedTeam(response.data);
			setShowAddMemberPrompt(true);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: inviteTeamMemberMutate, isPending: isInviting } =
		useApiMutation<
			Response<void>,
			{ email: string; role: string },
			{ teamId: string }
		>((params) => `/teams/${params.teamId}/members/invite`, "POST", {
			onSuccess: () => {
				toast({
					title: "Invitation sent",
					description: "Team member invitation has been sent successfully.",
				});
				setShowAddMemberPrompt(false);
				setInviteEmail("");
				setNewlyCreatedTeam(null);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const handleDeleteConfirm = () => {
		if (!teamToDelete) return;

		deleteTeamMutate({
			params: { id: teamToDelete.id },
			body: undefined,
		});
	};

	const handleUpdateName = (team: TeamSummary) => {
		if (!newName.trim()) {
			toast({
				title: "Invalid name",
				description: "Please enter a valid name for the team.",
				variant: "destructive",
			});
			return;
		}

		updateTeamMutate({
			params: { id: team.id },
			body: { name: newName.trim() },
		});
	};

	const onCreateTeam = (data: CreateTeamDto) => {
		// Trim whitespace from inputs
		const trimmedData = {
			...data,
			name: data.name.trim(),
			description: data.description?.trim(),
		};

		createTeamMutate({
			params: {},
			body: trimmedData,
		});
	};

	const truncateText = (text: string, maxLength: number) => {
		if (!text) return "";
		if (text.length <= maxLength) return text;
		return text.slice(0, maxLength) + "...";
	};

	const columns: ColumnDef<TeamSummary>[] = [
		{
			accessorKey: "name",
			header: "Name",
			cell: ({ row }) => {
				const team = row.original;
				if (editingTeam?.id === team.id) {
					return (
						<div className="flex items-center gap-2">
							<Input
								key={team.id}
								autoFocus
								value={newName}
								onChange={(e) => setNewName(e.target.value)}
								className="h-8"
								placeholder="Enter new name"
							/>
							<PermissionButton
								variant="ghost"
								size="sm"
								permission={TeamPermission.MANAGE_TEAM_SETTINGS}
								onClick={() => handleUpdateName(team)}
								disabled={isUpdating}
							>
								Save
							</PermissionButton>
							<Button
								variant="ghost"
								size="sm"
								onClick={() => setEditingTeam(null)}
							>
								Cancel
							</Button>
						</div>
					);
				}

				return (
					<Link
						href={`/teams/${team.id}`}
						className="capitalize hover:underline"
					>
						{truncateText(team.name, 50)}
					</Link>
				);
			},
		},
		{
			accessorKey: "description",
			header: "Description",
			cell: ({ row }) => {
				return <p>{truncateText(row.original.description || "N/A", 50)}</p>;
			},
		},
		{
			accessorKey: "memberCount",
			header: "Members",
		},
		{
			accessorKey: "role",
			header: "Your Role",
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
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const team = row.original;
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
								onClick={() => navigator.clipboard.writeText(team.id)}
							>
								Copy ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />

							<PermissionMenuItem
								permission={TeamPermission.MANAGE_TEAM_SETTINGS}
								onClick={() => {
									setEditingTeam(team);
									setNewName(team.name);
								}}
							>
								Edit Name
							</PermissionMenuItem>

							<PermissionMenuItem permission={TeamPermission.VIEW_SETTINGS}>
								<Link href={`/teams/${team.id}`} className="w-full">
									View Details
								</Link>
							</PermissionMenuItem>

							<PermissionMenuItem
								permission={TeamPermission.MANAGE_MEMBER_ROLES}
							>
								<Link href={`/teams/${team.id}/members`} className="w-full">
									Manage Members
								</Link>
							</PermissionMenuItem>

							<DropdownMenuSeparator />

							<PermissionMenuItem
								permission={TeamPermission.MANAGE_TEAM_SETTINGS}
								onClick={() => setTeamToDelete(team)}
								className="text-destructive"
							>
								Delete
							</PermissionMenuItem>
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
				placeholder="Search teams..."
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				className="border-0 p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
			/>
		</div>
	);

	// Handle keyboard shortcuts
	const handleKeyDown = (e: React.KeyboardEvent) => {
		// Close dialog on Escape key
		if (e.key === "Escape") {
			setIsCreateDialogOpen(false);
			reset();
		}

		// Submit form on Ctrl+Enter or Command+Enter
		if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
			handleSubmit(onCreateTeam)();
			e.preventDefault();
		}
	};

	const handleInviteMember = (e: React.FormEvent) => {
		e.preventDefault();
		if (!newlyCreatedTeam || !inviteEmail.trim()) return;

		inviteTeamMemberMutate({
			params: { teamId: newlyCreatedTeam.id },
			body: {
				email: inviteEmail.trim(),
				role: "member",
			},
		});
	};

	const handleGoToTeam = () => {
		if (newlyCreatedTeam) {
			router.push(`/teams/${newlyCreatedTeam.id}`);
			setShowAddMemberPrompt(false);
			setNewlyCreatedTeam(null);
		}
	};

	return (
		<>
			<div className="w-full">
				<div className="flex justify-between items-center mb-4"></div>

				<DataTable
					columns={columns}
					data={teamsSummary?.data || []}
					loading={isFetching}
					filterComponent={searchFilter}
					refresh={refetch}
					title="Teams"
					action={
						<PermissionContainer
							permission={TeamPermission.MANAGE_TEAM_SETTINGS}
							fallback={
								<Button
									variant="outline"
									disabled
									className="flex items-center gap-1.5 opacity-70"
								>
									<PlusCircle className="h-4 w-4" />
									<span>Create Team</span>
								</Button>
							}
						>
							<Dialog
								open={isCreateDialogOpen}
								onOpenChange={(open) => {
									setIsCreateDialogOpen(open);
									if (!open) reset();
								}}
							>
								<DialogTrigger asChild>
									<Button className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white font-medium">
										<PlusCircle className="h-4 w-4" />
										<span>Create Team</span>
									</Button>
								</DialogTrigger>
								<DialogContent className="sm:max-w-md">
									<DialogHeader>
										<DialogTitle className="text-xl">
											Create New Team
										</DialogTitle>
										<DialogDescription>
											Create a new team to collaborate with your colleagues.
											Teams help organize your work and manage access to
											resources.
										</DialogDescription>
									</DialogHeader>
									<form
										onSubmit={handleSubmit(onCreateTeam)}
										className="space-y-6"
										onKeyDown={handleKeyDown}
									>
										<div className="space-y-2">
											<Label htmlFor="name" className="text-sm font-medium">
												Team Name <span className="text-destructive">*</span>
											</Label>
											<Input
												id="name"
												placeholder="Enter team name"
												autoFocus
												className={`w-full ${
													errors.name
														? "border-destructive focus-visible:ring-destructive"
														: ""
												}`}
												{...register("name", {
													required: "Team name is required",
													minLength: {
														value: 2,
														message: "Team name must be at least 2 characters",
													},
													maxLength: {
														value: 50,
														message: "Team name cannot exceed 50 characters",
													},
												})}
											/>
											{errors.name && (
												<p className="text-sm text-destructive mt-1">
													{errors.name.message}
												</p>
											)}
										</div>
										<div className="space-y-2">
											<div className="flex justify-between items-center">
												<Label
													htmlFor="description"
													className="text-sm font-medium"
												>
													Description (Optional)
												</Label>
												<span className="text-xs text-muted-foreground">
													{watch("description")?.length || 0}/200
												</span>
											</div>
											<Textarea
												id="description"
												placeholder="Describe the purpose of this team"
												className="resize-none min-h-[100px]"
												{...register("description", {
													maxLength: {
														value: 200,
														message: "Description cannot exceed 200 characters",
													},
												})}
											/>
											{errors.description && (
												<p className="text-sm text-destructive mt-1">
													{errors.description.message}
												</p>
											)}
										</div>
										<div className="flex justify-end gap-3 pt-2">
											<Button
												type="button"
												variant="outline"
												onClick={() => {
													setIsCreateDialogOpen(false);
													reset();
												}}
												className="px-4"
											>
												Cancel
											</Button>
											<PermissionButton
												type="submit"
												permission={TeamPermission.MANAGE_TEAM_SETTINGS}
												disabled={isCreating || !isDirty || !isValid}
												className="px-4 bg-primary hover:bg-primary/90"
											>
												{isCreating ? (
													<>
														<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
														Creating...
													</>
												) : (
													"Create Team"
												)}
											</PermissionButton>
										</div>
									</form>
								</DialogContent>
							</Dialog>
						</PermissionContainer>
					}
				/>
			</div>

			{/* Add Member Prompt Dialog */}
			<Dialog
				open={showAddMemberPrompt}
				onOpenChange={(open) => {
					if (!open) {
						setShowAddMemberPrompt(false);
						setNewlyCreatedTeam(null);
						setInviteEmail("");
					}
				}}
			>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="text-xl">
							Add Your First Team Member
						</DialogTitle>
						<DialogDescription>
							Would you like to invite someone to join your new team "
							{newlyCreatedTeam?.name}"?
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleInviteMember} className="space-y-6">
						<div className="space-y-2">
							<Label htmlFor="email" className="text-sm font-medium">
								Email Address <span className="text-destructive">*</span>
							</Label>
							<Input
								id="email"
								type="email"
								placeholder="Enter email address"
								value={inviteEmail}
								onChange={(e) => setInviteEmail(e.target.value)}
								autoFocus
								className="w-full"
								required
								pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
							/>
							<p className="text-xs text-muted-foreground">
								An invitation will be sent to this email address
							</p>
						</div>
						<div className="flex justify-between gap-3 pt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setShowAddMemberPrompt(false);
									setNewlyCreatedTeam(null);
									setInviteEmail("");
								}}
								className="px-4"
							>
								Skip for Now
							</Button>
							<div className="flex gap-2">
								<Button
									type="button"
									variant="secondary"
									onClick={handleGoToTeam}
									className="px-4"
								>
									Go to Team
								</Button>
								<PermissionButton
									type="submit"
									permission={TeamPermission.INVITE_MEMBERS}
									disabled={isInviting || !inviteEmail.trim()}
									className="px-4 bg-primary hover:bg-primary/90"
									fallback={
										<Button
											disabled={true}
											className="px-4 bg-muted text-muted-foreground"
											title="You don't have permission to invite members"
										>
											<ShieldIcon className="mr-2 h-4 w-4" />
											Invite Member
										</Button>
									}
								>
									{isInviting ? (
										<>
											<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
											Inviting...
										</>
									) : (
										<>
											<UserPlus className="mr-2 h-4 w-4" />
											Invite Member
										</>
									)}
								</PermissionButton>
							</div>
						</div>
					</form>
				</DialogContent>
			</Dialog>

			<AlertDialog
				open={!!teamToDelete}
				onOpenChange={(open) => !open && setTeamToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This will permanently delete the team "{teamToDelete?.name}". This
							action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<PermissionButton
							permission={TeamPermission.MANAGE_TEAM_SETTINGS}
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
							fallback={
								<Button
									disabled={true}
									className="bg-muted text-muted-foreground cursor-not-allowed"
								>
									Delete
								</Button>
							}
						>
							{isDeleting ? (
								<>
									<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
									Deleting...
								</>
							) : (
								"Delete"
							)}
						</PermissionButton>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
