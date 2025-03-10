"use client";

import { useState, useRef, useEffect } from "react";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Check,
	ChevronDown,
	Edit,
	Loader2,
	Plus,
	Trash2,
	X,
} from "lucide-react";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusDropdownProps {
	contactId: string;
	currentStatus?: ContactStatus;
	onStatusChange?: (status: ContactStatus | null) => void;
	disabled?: boolean;
}

export function StatusDropdown({
	contactId,
	currentStatus,
	onStatusChange,
	disabled = false,
}: StatusDropdownProps) {
	const [open, setOpen] = useState(false);
	const [isAddingNew, setIsAddingNew] = useState(false);
	const [isEditing, setIsEditing] = useState<string | null>(null);
	const [newStatusName, setNewStatusName] = useState("");
	const [newStatusColor, setNewStatusColor] = useState("#3498db");
	const [editStatusName, setEditStatusName] = useState("");
	const [editStatusColor, setEditStatusColor] = useState("");
	const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
	const colorInputRef = useRef<HTMLInputElement>(null);
	const editColorInputRef = useRef<HTMLInputElement>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Fetch all statuses
	const {
		data: statusesResponse,
		isFetching: isLoadingStatuses,
		refetch,
	} = useApiQuery<Response<ContactStatus[]>>(
		["contact-statuses"],
		"/contacts/statuses"
	);

	// Update contact status
	const updateContactStatus = useApiMutation<
		Response<any>,
		{ statusId: string | null }
	>(() => `/contacts/contact/${contactId}/status`, "PATCH", {
		onSuccess: (data) => {
			toast({
				title: "Status updated",
				description: "Contact status has been updated successfully.",
			});
			if (onStatusChange) {
				onStatusChange(data.data.status);
			}
			setUpdatingStatusId(null);
			setOpen(false);
		},
		onError: (error) => {
			setUpdatingStatusId(null);
			showErrorToast(error);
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
			setIsAddingNew(false);
			setNewStatusName("");
			refetch();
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
			setIsEditing(null);
			refetch();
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
				refetch();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const handleStatusSelect = (status: ContactStatus | null) => {
		setUpdatingStatusId(status?.id || "none");
		updateContactStatus.mutate({
			params: {},
			body: {
				statusId: status?.id || null,
			},
		});
	};

	const handleAddNewStatus = () => {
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

	const handleUpdateStatus = (id: string) => {
		if (!editStatusName.trim()) {
			toast({
				title: "Invalid name",
				description: "Please enter a valid name for the status.",
				variant: "destructive",
			});
			return;
		}

		updateStatus.mutate({
			params: { id },
			body: {
				name: editStatusName.trim(),
				color: editStatusColor,
			},
		});
	};

	const handleDeleteStatus = (id: string) => {
		deleteStatus.mutate({
			params: { id },
			body: undefined,
		});
	};

	const startEditing = (status: ContactStatus) => {
		setIsEditing(status.id);
		setEditStatusName(status.name);
		setEditStatusColor(status.color);
	};

	useEffect(() => {
		if (isAddingNew && colorInputRef.current) {
			colorInputRef.current.focus();
		}
	}, [isAddingNew]);

	useEffect(() => {
		if (isEditing && editColorInputRef.current) {
			editColorInputRef.current.focus();
		}
	}, [isEditing]);

	// Determine if the dropdown should be disabled
	const isDropdownDisabled = disabled || updateContactStatus.isPending;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					role="combobox"
					aria-expanded={open}
					className={cn(
						"w-full justify-between",
						updateContactStatus.isPending && "opacity-70"
					)}
					disabled={isDropdownDisabled}
				>
					{updateContactStatus.isPending ? (
						<div className="flex items-center gap-2">
							<Loader2 className="h-3 w-3 animate-spin" />
							<span>Updating...</span>
						</div>
					) : currentStatus ? (
						<div className="flex items-center gap-2">
							<div
								className="w-3 h-3 rounded-full"
								style={{ backgroundColor: currentStatus.color }}
							/>
							<span>{currentStatus.name}</span>
						</div>
					) : (
						"Select status"
					)}
					<ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-[220px] p-0">
				<div className="max-h-[300px] overflow-auto">
					{/* Loading state */}
					{isLoadingStatuses && (
						<div className="p-2 space-y-2">
							<Skeleton className="h-6 w-full" />
							<Skeleton className="h-6 w-full" />
							<Skeleton className="h-6 w-full" />
						</div>
					)}

					{/* No status option */}
					{!isLoadingStatuses && (
						<div
							className={cn(
								"flex items-center justify-between px-2 py-1.5 hover:bg-muted cursor-pointer",
								!currentStatus && "bg-muted",
								updatingStatusId === "none" && "opacity-70"
							)}
							onClick={() => handleStatusSelect(null)}
						>
							<span>No status</span>
							{updatingStatusId === "none" ? (
								<Loader2 className="h-3 w-3 animate-spin" />
							) : !currentStatus ? (
								<Check className="h-4 w-4" />
							) : null}
						</div>
					)}

					{/* Status list */}
					{!isLoadingStatuses &&
						statusesResponse?.data?.map((status) => (
							<div key={status.id} className="border-t">
								{isEditing === status.id ? (
									<div className="p-2 space-y-2">
										<Input
											value={editStatusName}
											onChange={(e) => setEditStatusName(e.target.value)}
											placeholder="Status name"
											className="h-7 text-xs"
											disabled={updateStatus.isPending}
										/>
										<div className="flex items-center gap-2">
											<div className="flex-1 flex items-center gap-2">
												<input
													ref={editColorInputRef}
													type="color"
													value={editStatusColor}
													onChange={(e) => setEditStatusColor(e.target.value)}
													className="w-6 h-6 p-0 border-0"
													disabled={updateStatus.isPending}
												/>
												<span className="text-xs text-muted-foreground">
													Color
												</span>
											</div>
											{updateStatus.isPending ? (
												<Loader2 className="h-3 w-3 animate-spin" />
											) : (
												<>
													<Button
														size="icon"
														variant="ghost"
														className="h-6 w-6"
														onClick={() => handleUpdateStatus(status.id)}
													>
														<Check className="h-3 w-3" />
													</Button>
													<Button
														size="icon"
														variant="ghost"
														className="h-6 w-6"
														onClick={() => setIsEditing(null)}
													>
														<X className="h-3 w-3" />
													</Button>
												</>
											)}
										</div>
									</div>
								) : (
									<div
										className={cn(
											"flex items-center justify-between px-2 py-1.5 hover:bg-muted cursor-pointer group",
											currentStatus?.id === status.id && "bg-muted",
											updatingStatusId === status.id && "opacity-70"
										)}
									>
										<div
											className="flex items-center gap-2 flex-1"
											onClick={() => handleStatusSelect(status)}
										>
											<div
												className="w-3 h-3 rounded-full"
												style={{ backgroundColor: status.color }}
											/>
											<span>{status.name}</span>
											{updatingStatusId === status.id && (
												<Loader2 className="h-3 w-3 animate-spin ml-auto" />
											)}
										</div>
										<div className="flex items-center opacity-0 group-hover:opacity-100">
											{!deleteStatus.isPending &&
												!updateContactStatus.isPending && (
													<>
														<Button
															size="icon"
															variant="ghost"
															className="h-6 w-6"
															onClick={(e) => {
																e.stopPropagation();
																startEditing(status);
															}}
														>
															<Edit className="h-3 w-3" />
														</Button>
														<Button
															size="icon"
															variant="ghost"
															className="h-6 w-6 text-destructive"
															onClick={(e) => {
																e.stopPropagation();
																handleDeleteStatus(status.id);
															}}
														>
															<Trash2 className="h-3 w-3" />
														</Button>
													</>
												)}
											{deleteStatus.isPending &&
												deleteStatus.variables?.params.id === status.id && (
													<Loader2 className="h-3 w-3 animate-spin ml-1" />
												)}
										</div>
									</div>
								)}
							</div>
						))}

					{/* Add new status */}
					{!isLoadingStatuses && (
						<div className="border-t">
							{isAddingNew ? (
								<div className="p-2 space-y-2">
									<Input
										value={newStatusName}
										onChange={(e) => setNewStatusName(e.target.value)}
										placeholder="Status name"
										className="h-7 text-xs"
										disabled={createStatus.isPending}
									/>
									<div className="flex items-center gap-2">
										<div className="flex-1 flex items-center gap-2">
											<input
												ref={colorInputRef}
												type="color"
												value={newStatusColor}
												onChange={(e) => setNewStatusColor(e.target.value)}
												className="w-6 h-6 p-0 border-0"
												disabled={createStatus.isPending}
											/>
											<span className="text-xs text-muted-foreground">
												Color
											</span>
										</div>
										{createStatus.isPending ? (
											<Loader2 className="h-3 w-3 animate-spin" />
										) : (
											<>
												<Button
													size="icon"
													variant="ghost"
													className="h-6 w-6"
													onClick={handleAddNewStatus}
												>
													<Check className="h-3 w-3" />
												</Button>
												<Button
													size="icon"
													variant="ghost"
													className="h-6 w-6"
													onClick={() => setIsAddingNew(false)}
												>
													<X className="h-3 w-3" />
												</Button>
											</>
										)}
									</div>
								</div>
							) : (
								<div
									className="flex items-center gap-1 px-2 py-1.5 hover:bg-muted cursor-pointer text-primary"
									onClick={() => setIsAddingNew(true)}
								>
									<Plus className="h-3 w-3" />
									<span className="text-sm">Add new status</span>
								</div>
							)}
						</div>
					)}
				</div>
			</PopoverContent>
		</Popover>
	);
}
