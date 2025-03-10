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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Define the form schema with Zod
const statusFormSchema = z.object({
	name: z
		.string()
		.min(1, "Status name is required")
		.max(50, "Status name must be less than 50 characters"),
	color: z
		.string()
		.regex(
			/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
			"Please provide a valid hex color code"
		),
});

// Type for the form values
type StatusFormValues = z.infer<typeof statusFormSchema>;

// Predefined colors for quick selection
const predefinedColors = [
	"#ef4444", // Red
	"#f97316", // Orange
	"#f59e0b", // Amber
	"#84cc16", // Lime
	"#10b981", // Emerald
	"#06b6d4", // Cyan
	"#3b82f6", // Blue
	"#8b5cf6", // Violet
	"#d946ef", // Fuchsia
	"#ec4899", // Pink
	"#6b7280", // Gray
	"#000000", // Black
];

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
	const [editStatusId, setEditStatusId] = useState<string | null>(null);
	const [deleteStatusId, setDeleteStatusId] = useState<string | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Initialize React Hook Form
	const form = useForm<StatusFormValues>({
		resolver: zodResolver(statusFormSchema),
		defaultValues: {
			name: "",
			color: "#3b82f6", // Default blue color
		},
	});

	// Initialize edit form
	const editForm = useForm<StatusFormValues>({
		resolver: zodResolver(statusFormSchema),
		defaultValues: {
			name: "",
			color: "",
		},
	});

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
			form.reset();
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

	const handleAddStatus = (values: StatusFormValues) => {
		createStatus.mutate({
			params: {},
			body: {
				name: values.name.trim(),
				color: values.color,
			},
		});
	};

	const handleEditStatus = (values: StatusFormValues) => {
		if (!editStatusId) return;

		updateStatus.mutate({
			params: { id: editStatusId },
			body: {
				name: values.name.trim(),
				color: values.color,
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
		editForm.reset({
			name: status.name,
			color: status.color,
		});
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
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader className="pb-0">
						<DialogTitle>Add New Status</DialogTitle>
						<DialogDescription>
							Create a new status for your contacts. Statuses help you track the
							progress of your contacts.
						</DialogDescription>
					</DialogHeader>

					<Form {...form}>
						<form
							onSubmit={form.handleSubmit(handleAddStatus)}
							className="space-y-6"
						>
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Status Name</FormLabel>
										<FormControl>
											<Input
												placeholder="e.g., Lead, Customer, Prospect"
												{...field}
												disabled={createStatus.isPending}
											/>
										</FormControl>
										<FormDescription>
											Enter a descriptive name for this status.
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="color"
								render={({ field }) => (
									<FormItem className="flex flex-col">
										<FormLabel>Status Color</FormLabel>
										<div className="flex items-center gap-2">
											<Popover>
												<PopoverTrigger asChild>
													<Button
														type="button"
														variant="outline"
														className={cn(
															"w-[40px] h-[40px] p-0 rounded-md",
															!field.value && "text-muted-foreground"
														)}
														style={{ backgroundColor: field.value }}
														disabled={createStatus.isPending}
													>
														<span className="sr-only">Open color picker</span>
													</Button>
												</PopoverTrigger>
												<PopoverContent className="w-64">
													<div className="grid grid-cols-6 gap-2">
														{predefinedColors.map((color) => (
															<div
																key={color}
																className="w-8 h-8 rounded-md cursor-pointer border border-muted hover:scale-110 transition-transform"
																style={{ backgroundColor: color }}
																onClick={() =>
																	form.setValue("color", color, {
																		shouldValidate: true,
																	})
																}
															/>
														))}
													</div>
													<div className="flex items-center gap-2 mt-4">
														<FormControl>
															<Input
																{...field}
																type="text"
																placeholder="#000000"
																className="flex-1"
															/>
														</FormControl>
														<FormControl>
															<Input
																type="color"
																value={field.value}
																onChange={(e) =>
																	form.setValue("color", e.target.value, {
																		shouldValidate: true,
																	})
																}
																className="w-10 h-10 p-0 border-0"
															/>
														</FormControl>
													</div>
												</PopoverContent>
											</Popover>
											<FormControl>
												<Input
													{...field}
													placeholder="#000000"
													className="flex-1"
													disabled={createStatus.isPending}
												/>
											</FormControl>
										</div>
										<FormDescription>
											Choose a color to represent this status.
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>

							<DialogFooter>
								<Button
									variant="outline"
									type="button"
									onClick={() => setIsAddDialogOpen(false)}
									disabled={createStatus.isPending}
								>
									Cancel
								</Button>
								<Button type="submit" disabled={createStatus.isPending}>
									{createStatus.isPending ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Creating...
										</>
									) : (
										"Create Status"
									)}
								</Button>
							</DialogFooter>
						</form>
					</Form>
				</DialogContent>
			</Dialog>

			{/* Edit Status Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className="sm:max-w-[425px]">
					<DialogHeader>
						<DialogTitle>Edit Status</DialogTitle>
						<DialogDescription>
							Update the name and color of this status.
						</DialogDescription>
					</DialogHeader>

					<Form {...editForm}>
						<form
							onSubmit={editForm.handleSubmit(handleEditStatus)}
							className="space-y-6"
						>
							<FormField
								control={editForm.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Status Name</FormLabel>
										<FormControl>
											<Input
												placeholder="Status name"
												{...field}
												disabled={updateStatus.isPending}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={editForm.control}
								name="color"
								render={({ field }) => (
									<FormItem className="flex flex-col">
										<FormLabel>Status Color</FormLabel>
										<div className="flex items-center gap-2">
											<Popover>
												<PopoverTrigger asChild>
													<Button
														type="button"
														variant="outline"
														className={cn(
															"w-[40px] h-[40px] p-0 rounded-md",
															!field.value && "text-muted-foreground"
														)}
														style={{ backgroundColor: field.value }}
														disabled={updateStatus.isPending}
													>
														<span className="sr-only">Open color picker</span>
													</Button>
												</PopoverTrigger>
												<PopoverContent className="w-64">
													<div className="grid grid-cols-6 gap-2">
														{predefinedColors.map((color) => (
															<div
																key={color}
																className="w-8 h-8 rounded-md cursor-pointer border border-muted hover:scale-110 transition-transform"
																style={{ backgroundColor: color }}
																onClick={() =>
																	editForm.setValue("color", color, {
																		shouldValidate: true,
																	})
																}
															/>
														))}
													</div>
													<div className="flex items-center gap-2 mt-4">
														<FormControl>
															<Input
																{...field}
																type="text"
																placeholder="#000000"
																className="flex-1"
															/>
														</FormControl>
														<FormControl>
															<Input
																type="color"
																value={field.value}
																onChange={(e) =>
																	editForm.setValue("color", e.target.value, {
																		shouldValidate: true,
																	})
																}
																className="w-10 h-10 p-0 border-0"
															/>
														</FormControl>
													</div>
												</PopoverContent>
											</Popover>
											<FormControl>
												<Input
													{...field}
													placeholder="#000000"
													className="flex-1"
													disabled={updateStatus.isPending}
												/>
											</FormControl>
										</div>
										<FormMessage />
									</FormItem>
								)}
							/>

							<DialogFooter>
								<Button
									variant="outline"
									type="button"
									onClick={() => setIsEditDialogOpen(false)}
									disabled={updateStatus.isPending}
								>
									Cancel
								</Button>
								<Button type="submit" disabled={updateStatus.isPending}>
									{updateStatus.isPending ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Updating...
										</>
									) : (
										"Update Status"
									)}
								</Button>
							</DialogFooter>
						</form>
					</Form>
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
