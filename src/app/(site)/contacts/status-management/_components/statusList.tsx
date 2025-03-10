"use client";

import { useState, useRef } from "react";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Check, Edit, Loader2, Plus, RefreshCw, Trash2, X } from "lucide-react";

interface StatusListProps {
	statuses: ContactStatus[];
	isLoading: boolean;
	onRefresh: () => void;
}

export default function StatusList({
	statuses,
	isLoading,
	onRefresh,
}: StatusListProps) {
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [newStatusName, setNewStatusName] = useState("");
	const [newStatusColor, setNewStatusColor] = useState("#3498db");
	const [editStatusId, setEditStatusId] = useState<string | null>(null);
	const [editStatusName, setEditStatusName] = useState("");
	const [editStatusColor, setEditStatusColor] = useState("");
	const [deleteStatusId, setDeleteStatusId] = useState<string | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Create new status
	const createStatus = useApiMutation<
		Response<ContactStatus>,
		{ name: string; color: string }
	>(() => "/contacts/statuses", "POST", {
		onSuccess: () => {
			toast({
				title: "Status created",
				description: "New status has been created successfully.",
			});
			setIsAddDialogOpen(false);
			setNewStatusName("");
			setNewStatusColor("#3498db");
			onRefresh();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	// Update status
	const updateStatus = useApiMutation<
		Response<ContactStatus>,
		{ name: string; color: string },
		{ id: string }
	>((params) => `/contacts/statuses/${params.id}`, "PATCH", {
		onSuccess: () => {
			toast({
				title: "Status updated",
				description: "Status has been updated successfully.",
			});
			setIsEditDialogOpen(false);
			setEditStatusId(null);
			setEditStatusName("");
			setEditStatusColor("");
			onRefresh();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	// Delete status
	const deleteStatus = useApiMutation<Response<void>, void, { id: string }>(
		(params) => `/contacts/statuses/${params.id}`,
		"DELETE",
		{
			onSuccess: () => {
				toast({
					title: "Status deleted",
					description: "Status has been deleted successfully.",
				});
				setIsDeleteDialogOpen(false);
				setDeleteStatusId(null);
				onRefresh();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleAddStatus = () => {
		if (!newStatusName.trim()) {
			toast({
				title: "Invalid name",
				description: "Please enter a valid name for the status.",
				variant: "destructive",
			});
			return;
		}

		createStatus.mutate({
			params: {},
			body: {
				name: newStatusName.trim(),
				color: newStatusColor,
			},
		});
	};

	const handleEditStatus = () => {
		if (!editStatusId || !editStatusName.trim()) {
			toast({
				title: "Invalid data",
				description: "Please enter a valid name for the status.",
				variant: "destructive",
			});
			return;
		}

		updateStatus.mutate({
			params: { id: editStatusId },
			body: {
				name: editStatusName.trim(),
				color: editStatusColor,
			},
		});
	};

	const handleDeleteStatus = () => {
		if (!deleteStatusId) return;

		// Show a confirmation toast with more details
		toast({
			title: "Deleting status",
			description:
				"Any contacts using this status will have their status removed.",
			variant: "default",
		});

		deleteStatus.mutate({
			params: { id: deleteStatusId },
			body: undefined,
		});
	};

	const openEditDialog = (status: ContactStatus) => {
		setEditStatusId(status.id);
		setEditStatusName(status.name);
		setEditStatusColor(status.color);
		setIsEditDialogOpen(true);
	};

	const openDeleteDialog = (statusId: string) => {
		setDeleteStatusId(statusId);
		setIsDeleteDialogOpen(true);
	};

	// Render skeleton rows for loading state
	const renderSkeletonRows = () => {
		return Array(3)
			.fill(0)
			.map((_, index) => (
				<TableRow key={`skeleton-${index}`}>
					<TableCell>
						<Skeleton className="h-6 w-6 rounded-full" />
					</TableCell>
					<TableCell>
						<Skeleton className="h-6 w-32" />
					</TableCell>
					<TableCell className="text-right">
						<Skeleton className="h-6 w-20 ml-auto" />
					</TableCell>
				</TableRow>
			));
	};

	return (
		<div className="space-y-4">
			<Button
				size="sm"
				onClick={() => setIsAddDialogOpen(true)}
				className="w-full"
			>
				<Plus className="h-4 w-4 mr-2" />
				Add New Status
			</Button>

			<div className="border rounded-md overflow-hidden">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className="w-[60px]">Color</TableHead>
							<TableHead>Name</TableHead>
							<TableHead className="text-right">Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{isLoading ? (
							renderSkeletonRows()
						) : statuses.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={3}
									className="text-center py-6 text-muted-foreground"
								>
									No statuses found. Create your first status to get started.
								</TableCell>
							</TableRow>
						) : (
							statuses.map((status) => (
								<TableRow key={status.id}>
									<TableCell>
										<div
											className="w-5 h-5 rounded-full"
											style={{ backgroundColor: status.color }}
										/>
									</TableCell>
									<TableCell className="font-medium">{status.name}</TableCell>
									<TableCell className="text-right">
										<div className="flex justify-end gap-1">
											<Button
												variant="ghost"
												size="icon"
												onClick={() => openEditDialog(status)}
												className="h-7 w-7"
											>
												<Edit className="h-3.5 w-3.5" />
												<span className="sr-only">Edit</span>
											</Button>
											<Button
												variant="ghost"
												size="icon"
												className="h-7 w-7 text-destructive hover:text-destructive"
												onClick={() => openDeleteDialog(status.id)}
											>
												<Trash2 className="h-3.5 w-3.5" />
												<span className="sr-only">Delete</span>
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>

			{/* Add Status Dialog */}
			<Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Add New Status</DialogTitle>
						<DialogDescription>
							Create a new status for your contacts. Statuses help you track the
							progress of your contacts.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid gap-2">
							<label htmlFor="name" className="text-sm font-medium">
								Status Name
							</label>
							<Input
								id="name"
								value={newStatusName}
								onChange={(e) => setNewStatusName(e.target.value)}
								placeholder="e.g., Lead, Customer, Prospect"
								disabled={createStatus.isPending}
							/>
						</div>
						<div className="grid gap-2">
							<label htmlFor="color" className="text-sm font-medium">
								Status Color
							</label>
							<div className="flex items-center gap-3">
								<input
									type="color"
									id="color"
									value={newStatusColor}
									onChange={(e) => setNewStatusColor(e.target.value)}
									className="w-10 h-10 p-0 border-0 rounded"
									disabled={createStatus.isPending}
								/>
								<span className="text-sm text-muted-foreground">
									Choose a color to represent this status
								</span>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsAddDialogOpen(false)}
							disabled={createStatus.isPending}
						>
							Cancel
						</Button>
						<Button onClick={handleAddStatus} disabled={createStatus.isPending}>
							{createStatus.isPending ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Creating...
								</>
							) : (
								<>Create Status</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Status Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Status</DialogTitle>
						<DialogDescription>
							Update the name and color of this status.
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid gap-2">
							<label htmlFor="edit-name" className="text-sm font-medium">
								Status Name
							</label>
							<Input
								id="edit-name"
								value={editStatusName}
								onChange={(e) => setEditStatusName(e.target.value)}
								placeholder="Status name"
								disabled={updateStatus.isPending}
							/>
						</div>
						<div className="grid gap-2">
							<label htmlFor="edit-color" className="text-sm font-medium">
								Status Color
							</label>
							<div className="flex items-center gap-3">
								<input
									type="color"
									id="edit-color"
									value={editStatusColor}
									onChange={(e) => setEditStatusColor(e.target.value)}
									className="w-10 h-10 p-0 border-0 rounded"
									disabled={updateStatus.isPending}
								/>
								<span className="text-sm text-muted-foreground">
									Choose a color to represent this status
								</span>
							</div>
						</div>
					</div>
					<DialogFooter>
						<Button
							variant="outline"
							onClick={() => setIsEditDialogOpen(false)}
							disabled={updateStatus.isPending}
						>
							Cancel
						</Button>
						<Button
							onClick={handleEditStatus}
							disabled={updateStatus.isPending}
						>
							{updateStatus.isPending ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Updating...
								</>
							) : (
								<>Update Status</>
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Delete Status Confirmation */}
			<AlertDialog
				open={isDeleteDialogOpen}
				onOpenChange={setIsDeleteDialogOpen}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Are you sure?</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete the
							status.
							<p className="mt-2 font-medium text-destructive">
								Important: Any contacts currently using this status will have
								their status removed.
							</p>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={deleteStatus.isPending}>
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteStatus}
							disabled={deleteStatus.isPending}
							className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
						>
							{deleteStatus.isPending ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Deleting...
								</>
							) : (
								<>Delete</>
							)}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
