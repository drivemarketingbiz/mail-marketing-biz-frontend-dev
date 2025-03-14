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
import { MoreHorizontal, PlusCircle, Search } from "lucide-react";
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
import { CreateTeamDto, TeamSummary } from "@/interfaces/team";
import { useForm } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function TeamsTable() {
	const [teamToDelete, setTeamToDelete] = useState<TeamSummary | null>(null);
	const [editingTeam, setEditingTeam] = useState<TeamSummary | null>(null);
	const [newName, setNewName] = useState("");
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<CreateTeamDto>();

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
		onSuccess: () => {
			toast({
				title: "Team created",
				description: "The team has been created successfully.",
			});
			setIsCreateDialogOpen(false);
			reset();
			refetch();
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
		createTeamMutate({
			params: {},
			body: data,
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
							<Button
								variant="ghost"
								size="sm"
								onClick={() => handleUpdateName(team)}
								disabled={isUpdating}
							>
								Save
							</Button>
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
							{(team.isOwner || team.role === "admin") && (
								<DropdownMenuItem
									onClick={() => {
										setEditingTeam(team);
										setNewName(team.name);
									}}
								>
									Edit Name
								</DropdownMenuItem>
							)}
							<Link href={`/teams/${team.id}`}>
								<DropdownMenuItem>View Details</DropdownMenuItem>
							</Link>
							<Link href={`/teams/${team.id}/members`}>
								<DropdownMenuItem>Manage Members</DropdownMenuItem>
							</Link>
							<DropdownMenuSeparator />
							{team.isOwner && (
								<DropdownMenuItem
									onClick={() => setTeamToDelete(team)}
									className="text-destructive"
								>
									Delete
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
				placeholder="Search teams..."
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				className="border-0 p-0 focus-visible:ring-0 focus-visible:ring-offset-0"
			/>
		</div>
	);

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
						<Dialog
							open={isCreateDialogOpen}
							onOpenChange={setIsCreateDialogOpen}
						>
							<DialogTrigger asChild>
								<Button>
									<PlusCircle className="mr-2 h-4 w-4" />
									Create Team
								</Button>
							</DialogTrigger>
							<DialogContent>
								<DialogHeader>
									<DialogTitle>Create New Team</DialogTitle>
								</DialogHeader>
								<form
									onSubmit={handleSubmit(onCreateTeam)}
									className="space-y-4 mt-4"
								>
									<div className="space-y-2">
										<Label htmlFor="name">Team Name</Label>
										<Input
											id="name"
											placeholder="Enter team name"
											{...register("name", {
												required: "Team name is required",
											})}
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
												setIsCreateDialogOpen(false);
												reset();
											}}
										>
											Cancel
										</Button>
										<Button type="submit" disabled={isCreating}>
											Create Team
										</Button>
									</div>
								</form>
							</DialogContent>
						</Dialog>
					}
				/>
			</div>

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
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
