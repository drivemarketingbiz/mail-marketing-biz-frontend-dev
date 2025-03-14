"use client";

import { useParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	Team,
	UpdateTeamDto,
	InviteTeamMemberDto,
	TeamRole,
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
import { ArrowLeft, Calendar, Edit, Info, Users, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

export default function TeamDetail() {
	const params = useParams();
	const router = useRouter();
	const teamId = params.id as string;
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isDirty, isValid },
		watch,
	} = useForm<UpdateTeamDto>({
		mode: "onChange",
	});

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
					inviteForm.reset();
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
	const isOwner = team?.ownerId === team?.owner?.id;
	const isAdmin = team?.members?.some(
		(member) => member.userId === team?.owner?.id && member.role === "admin"
	);
	const canEdit = isOwner || isAdmin;
	const canManageMembers = isOwner || isAdmin;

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
			<div className="flex items-center justify-between w-full border-b pb-4">
				<div className="flex items-center gap-3">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => router.push("/teams")}
						className="rounded-full h-8 w-8"
					>
						<ArrowLeft className="h-4 w-4" />
					</Button>
					{isFetching ? (
						<Skeleton className="h-8 w-48" />
					) : (
						<h1 className="text-2xl font-bold">
							{team?.name || "Team Details"}
						</h1>
					)}
				</div>
				{canEdit && (
					<div className="flex items-center gap-2">
						{canManageMembers && (
							<Button
								onClick={() => setIsInviteDialogOpen(true)}
								variant="default"
								className="gap-1.5 bg-primary hover:bg-primary/90"
							>
								<UserPlus className="h-4 w-4" />
								Invite Member
							</Button>
						)}
						<Button
							onClick={handleEditClick}
							variant="outline"
							className="gap-1.5"
						>
							<Edit className="h-4 w-4" />
							Edit Team
						</Button>
					</div>
				)}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
				<div className="lg:col-span-1 space-y-6">
					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<CardTitle className="text-lg flex items-center gap-2">
									<Info className="h-4 w-4 text-muted-foreground" />
									Team Information
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent className="space-y-4">
							{isFetching ? (
								<>
									<Skeleton className="h-5 w-full max-w-md mb-2" />
									<Skeleton className="h-20 w-full" />
									<Skeleton className="h-5 w-48" />
								</>
							) : (
								<>
									<div>
										<h3 className="text-sm font-medium text-muted-foreground">
											Description
										</h3>
										<p className="mt-1">
											{team?.description || "No description provided."}
										</p>
									</div>
									<Separator />
									<div className="space-y-4">
										<div>
											<h3 className="text-sm font-medium text-muted-foreground">
												Owner
											</h3>
											<div className="flex items-center gap-2 mt-1">
												<Avatar className="h-6 w-6">
													<AvatarFallback className="text-xs bg-primary/10 text-primary">
														{getInitials(ownerName)}
													</AvatarFallback>
												</Avatar>
												<span>{ownerName}</span>
											</div>
										</div>
										<div>
											<h3 className="text-sm font-medium text-muted-foreground">
												Created
											</h3>
											<div className="flex items-center gap-2 mt-1">
												<Calendar className="h-4 w-4 text-muted-foreground" />
												<span>
													{team?.createdAt
														? format(new Date(team.createdAt), "PPP")
														: "Unknown"}
												</span>
											</div>
										</div>
										<div>
											<h3 className="text-sm font-medium text-muted-foreground">
												Last Updated
											</h3>
											<div className="flex items-center gap-2 mt-1">
												<Calendar className="h-4 w-4 text-muted-foreground" />
												<span>
													{team?.updatedAt
														? format(new Date(team.updatedAt), "PPP")
														: "Unknown"}
												</span>
											</div>
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</div>

				<div className="lg:col-span-2">
					<Card className="border-0 shadow-none">
						<CardHeader className="px-0 pt-0 pb-4">
							<div className="flex items-center justify-between">
								<CardTitle className="text-lg flex items-center gap-2">
									<Users className="h-4 w-4 text-muted-foreground" />
									Team Members
								</CardTitle>
							</div>
						</CardHeader>
						<CardContent className="p-0">
							<TeamMembersTable teamId={teamId} />
						</CardContent>
					</Card>
				</div>
			</div>

			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="text-xl">Edit Team</DialogTitle>
						<DialogDescription>
							Update your team's information. Changes will be visible to all
							team members.
						</DialogDescription>
					</DialogHeader>
					<form onSubmit={handleSubmit(onUpdateTeam)} className="space-y-6">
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
								<Label htmlFor="description" className="text-sm font-medium">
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
									setIsEditDialogOpen(false);
									reset();
								}}
								className="px-4"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={isUpdating || !isDirty || !isValid}
								className="px-4 bg-primary hover:bg-primary/90"
							>
								{isUpdating ? (
									<>
										<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
										Updating...
									</>
								) : (
									"Update Team"
								)}
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="text-xl">Invite Team Member</DialogTitle>
						<DialogDescription>
							Invite a new member to join your team. They will receive an email
							invitation.
						</DialogDescription>
					</DialogHeader>
					<form
						onSubmit={inviteForm.handleSubmit(onInviteMember)}
						className="space-y-6"
					>
						<div className="space-y-2">
							<Label htmlFor="email" className="text-sm font-medium">
								Email Address <span className="text-destructive">*</span>
							</Label>
							<Input
								id="email"
								type="email"
								placeholder="Enter email address"
								autoFocus
								className={`w-full ${
									inviteForm.formState.errors.email
										? "border-destructive focus-visible:ring-destructive"
										: ""
								}`}
								{...inviteForm.register("email", {
									required: "Email is required",
									pattern: {
										value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
										message: "Invalid email address",
									},
								})}
							/>
							{inviteForm.formState.errors.email && (
								<p className="text-sm text-destructive mt-1">
									{inviteForm.formState.errors.email.message}
								</p>
							)}
							<p className="text-xs text-muted-foreground">
								An invitation will be sent to this email address
							</p>
						</div>
						<div className="space-y-2">
							<Label htmlFor="role" className="text-sm font-medium">
								Role <span className="text-destructive">*</span>
							</Label>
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
								Admins can manage team members and settings. Members can access
								all team resources. Viewers have read-only access.
							</p>
						</div>
						<div className="flex justify-end gap-3 pt-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsInviteDialogOpen(false);
									inviteForm.reset();
								}}
								className="px-4"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={isInviting}
								className="px-4 bg-primary hover:bg-primary/90"
							>
								{isInviting ? (
									<>
										<span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
										Inviting...
									</>
								) : (
									"Send Invitation"
								)}
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
}
