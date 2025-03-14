"use client";

import { useParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Team, UpdateTeamDto } from "@/interfaces/team";
import PageHeader from "@/components/pageheader";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TeamMembersTable } from "./_components/teamMembersTable";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Edit, Users } from "lucide-react";

export default function TeamDetail() {
	const params = useParams();
	const router = useRouter();
	const teamId = params.id as string;
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<UpdateTeamDto>();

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

	const onUpdateTeam = (data: UpdateTeamDto) => {
		updateTeamMutate({
			params: { id: teamId },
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

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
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
							<PageHeader title={team?.name || "Team Details"} />
						)}
					</div>
				</div>
				{canEdit && (
					<Button onClick={handleEditClick}>
						<Edit className="mr-2 h-4 w-4" />
						Edit Team
					</Button>
				)}
			</div>

			<Tabs defaultValue="details" className="w-full">
				<TabsList>
					<TabsTrigger value="details">Details</TabsTrigger>
					<TabsTrigger value="members">
						<Users className="mr-2 h-4 w-4" />
						Members
					</TabsTrigger>
				</TabsList>
				<TabsContent value="details" className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Team Information</CardTitle>
							<CardDescription>View and manage team details</CardDescription>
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
										<h3 className="text-sm font-medium">Description</h3>
										<p className="text-sm text-muted-foreground mt-1">
											{team?.description || "No description provided."}
										</p>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<div>
											<h3 className="text-sm font-medium">Owner</h3>
											<p className="text-sm text-muted-foreground mt-1">
												{team?.owner
													? `${team.owner.firstName} ${
															team.owner.lastName || ""
													  }`.trim()
													: "Unknown"}
											</p>
										</div>
										<div>
											<h3 className="text-sm font-medium">Created</h3>
											<p className="text-sm text-muted-foreground mt-1">
												{team?.createdAt
													? format(new Date(team.createdAt), "PPP")
													: "Unknown"}
											</p>
										</div>
									</div>
								</>
							)}
						</CardContent>
					</Card>
				</TabsContent>
				<TabsContent value="members">
					<TeamMembersTable teamId={teamId} />
				</TabsContent>
			</Tabs>

			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Team</DialogTitle>
					</DialogHeader>
					<form
						onSubmit={handleSubmit(onUpdateTeam)}
						className="space-y-4 mt-4"
					>
						<div className="space-y-2">
							<Label htmlFor="name">Team Name</Label>
							<Input
								id="name"
								placeholder="Enter team name"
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
								placeholder="Enter team description"
								{...register("description")}
							/>
						</div>
						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsEditDialogOpen(false);
									reset();
								}}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isUpdating}>
								Update Team
							</Button>
						</div>
					</form>
				</DialogContent>
			</Dialog>
		</div>
	);
}
