"use client";

import { useParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	Team,
	UpdateTeamDto,
	InviteTeamMemberDto,
	TeamRole,
	TeamPermission,
} from "@/interfaces/team";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeamMembersTable } from "./_components/teamMembersTable";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { TeamPermissions } from "./_components/teamPermissions";
import { useUser } from "@/providers/userProvider";
import { PermissionGuard } from "./_components/permissionGuard";
import { Separator } from "@/components/ui/separator";

export default function TeamDetail() {
	const params = useParams();
	const router = useRouter();
	const teamId = params.id as string;
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
	const { user } = useUser();

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<UpdateTeamDto>();

	const inviteForm = useForm<InviteTeamMemberDto>({
		defaultValues: {
			role: TeamRole.MEMBER,
		},
	});

	const {
		data: teamData,
		isFetching,
		refetch,
	} = useApiQuery<Response<Team>>(["team", teamId], `/teams/${teamId}`);

	const { mutate: updateTeamMutate, isPending: isUpdating } = useApiMutation<
		Response<Team>,
		UpdateTeamDto,
		{ id: string }
	>((params) => `/teams/${params.id}`, "PATCH", {
		onSuccess: () => {
			toast({
				title: "Team updated",
				description: "The team has been updated successfully.",
			});
			setIsEditDialogOpen(false);
			refetch();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: inviteTeamMemberMutate, isPending: isInviting } =
		useApiMutation<Response<any>, InviteTeamMemberDto, { teamId: string }>(
			(params) => `/teams/${params.teamId}/members/invite`,
			"POST",
			{
				onSuccess: () => {
					toast({
						title: "Invitation sent",
						description: "The team invitation has been sent successfully.",
					});
					setIsInviteDialogOpen(false);
					inviteForm.reset({
						role: TeamRole.MEMBER,
					});
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const onUpdateTeam = (data: UpdateTeamDto) => {
		// Trim whitespace from inputs
		const trimmedData = {
			...data,
			name: data.name?.trim(),
			description: data.description?.trim(),
		};

		updateTeamMutate({
			params: { id: teamId },
			body: trimmedData,
		});
	};

	const onInviteMember = (data: InviteTeamMemberDto) => {
		inviteTeamMemberMutate({
			params: { teamId },
			body: data,
		});
	};

	const handleEditClick = () => {
		if (teamData?.data) {
			reset({
				name: teamData.data.name,
				description: teamData.data.description,
			});
			setIsEditDialogOpen(true);
		}
	};

	const team = teamData?.data;
	const isOwner = team?.ownerId === user?.id || false;
	const isAdmin =
		team?.members?.some(
			(member) => member.userId === user?.id && member.role === TeamRole.ADMIN
		) || false;

	// Get initials for avatar
	const getInitials = (name: string) => {
		return name
			.split(" ")
			.map((part) => part.charAt(0))
			.join("")
			.toUpperCase()
			.substring(0, 2);
	};

	const ownerName = team?.owner
		? `${team.owner.firstName} ${team.owner.lastName || ""}`.trim()
		: "Unknown";

	return (
		<div className="w-full h-full flex flex-col items-start gap-6 pb-8">
			{/* Header */}
			<div className="flex items-center justify-between w-full">
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => router.push("/teams")}
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<div>
						{isFetching ? (
							<Skeleton className="h-8 w-48" />
						) : (
							<h1 className="text-2xl font-bold">{team?.name}</h1>
						)}
					</div>
				</div>
				<div className="flex gap-2">
					<PermissionGuard
						teamId={teamId}
						permission={TeamPermission.INVITE_MEMBERS}
						fallback={null}
					>
						<Button
							onClick={() => setIsInviteDialogOpen(true)}
							className="flex items-center gap-1"
						>
							<UserPlus className="h-4 w-4" />
							<span className="hidden sm:inline">Invite Member</span>
						</Button>
					</PermissionGuard>
					<PermissionGuard
						teamId={teamId}
						permission={TeamPermission.MANAGE_TEAM_SETTINGS}
						fallback={null}
					>
						<Button
							variant="outline"
							onClick={handleEditClick}
							className="flex items-center gap-1"
						>
							<Edit className="h-4 w-4" />
							<span className="hidden sm:inline">Edit</span>
						</Button>
					</PermissionGuard>
				</div>
			</div>

			{/* Team Overview Section */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
				{/* Team Information */}
				<Card className="md:col-span-2">
					<CardHeader>
						<CardTitle>Team Information</CardTitle>
					</CardHeader>
					<CardContent>
						{isFetching ? (
							<div className="space-y-4">
								<Skeleton className="h-4 w-full" />
								<Skeleton className="h-20 w-full" />
								<Skeleton className="h-4 w-1/2" />
							</div>
						) : (
							<div className="space-y-4">
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Description
									</h3>
									<p className="mt-1">
										{team?.description || "No description provided."}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-muted-foreground">
										Created
									</h3>
									<p className="mt-1">
										{team?.createdAt
											? format(new Date(team.createdAt), "MMMM d, yyyy")
											: "Unknown"}
									</p>
								</div>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Team Owner */}
				<Card>
					<CardHeader>
						<CardTitle>Team Owner</CardTitle>
					</CardHeader>
					<CardContent>
						{isFetching ? (
							<div className="flex items-center gap-3">
								<Skeleton className="h-10 w-10 rounded-full" />
								<div>
									<Skeleton className="h-4 w-24" />
									<Skeleton className="h-3 w-32 mt-1" />
								</div>
							</div>
						) : (
							<div className="flex items-center gap-3">
								<Avatar>
									<AvatarFallback>{getInitials(ownerName)}</AvatarFallback>
								</Avatar>
								<div>
									<p className="font-medium">{ownerName}</p>
									<p className="text-sm text-muted-foreground">
										{team?.owner?.email}
									</p>
								</div>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			<Separator className="my-2" />

			{/* Team Members Section */}
			<TeamMembersTable teamId={teamId} />

			{/* Team Permissions Section - Only visible to owners and admins */}
			{(isOwner || isAdmin) && (
				<>
					<Separator className="my-2" />
					<div className="w-full">
						<h2 className="text-xl font-semibold mb-4">Role Permissions</h2>
						<TeamPermissions
							teamId={teamId}
							isOwner={isOwner}
							isAdmin={isAdmin}
						/>
					</div>
				</>
			)}

			{/* Edit Team Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Team</DialogTitle>
						<DialogDescription>Update your team information.</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleSubmit(onUpdateTeam)} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="name">Team Name</Label>
							<Input
								id="name"
								{...register("name", { required: "Team name is required" })}
							/>
							{errors.name && (
								<p className="text-sm text-destructive">
									{errors.name.message}
								</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="description">Description (Optional)</Label>
							<Textarea
								id="description"
								{...register("description")}
								rows={4}
							/>
						</div>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => setIsEditDialogOpen(false)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isUpdating}>
								Save Changes
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>

			{/* Invite Member Dialog */}
			<Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Invite Team Member</DialogTitle>
						<DialogDescription>
							Send an invitation to join your team.
						</DialogDescription>
					</DialogHeader>
					<form
						onSubmit={inviteForm.handleSubmit(onInviteMember)}
						className="space-y-4"
					>
						<div className="space-y-2">
							<Label htmlFor="email">Email Address</Label>
							<Input
								id="email"
								type="email"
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
									{isOwner && (
										<SelectItem value={TeamRole.ADMIN}>Admin</SelectItem>
									)}
									<SelectItem value={TeamRole.MEMBER}>Member</SelectItem>
									<SelectItem value={TeamRole.VIEWER}>Viewer</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => setIsInviteDialogOpen(false)}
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
		</div>
	);
}
