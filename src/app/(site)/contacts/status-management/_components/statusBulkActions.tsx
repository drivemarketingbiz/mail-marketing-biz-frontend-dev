"use client";

import { useState } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface ContactList {
	id: string;
	name: string;
	status: string;
	contactsCount: number;
	verifiedContactsCount: number;
	type: string;
	createdAt: string;
	updatedAt: string;
}

interface StatusBulkActionsProps {
	statuses: ContactStatus[];
	isLoading: boolean;
}

export default function StatusBulkActions({
	statuses,
	isLoading,
}: StatusBulkActionsProps) {
	const [selectedContactLists, setSelectedContactLists] = useState<string[]>(
		[]
	);
	const [targetStatus, setTargetStatus] = useState<string | null>(null);
	const [sourceStatus, setSourceStatus] = useState<string | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Fetch contact lists
	const { data: contactListsResponse, isFetching: isLoadingContactLists } =
		useApiQuery<Response<ContactList[]>>(["contact-lists"], "/contacts");

	// Bulk update status mutation
	const bulkUpdateStatus = useApiMutation<
		Response<{ updatedCount: number }>,
		{
			contactListIds: string[];
			sourceStatusId: string | null;
			targetStatusId: string | null;
		}
	>(() => "/contacts/bulk-update-status", "POST", {
		onSuccess: (data) => {
			toast({
				title: "Bulk update successful",
				description: `Updated status for ${data.data.updatedCount} contacts.`,
				variant: "default",
			});
			setSelectedContactLists([]);
			setSourceStatus(null);
			setTargetStatus(null);
		},
		onError: (error) => {
			const errorMessage =
				error.response?.data?.meta?.errors?.[0] ||
				"Failed to update contacts. Please try again.";

			toast({
				title: "Bulk update failed",
				description: errorMessage,
				variant: "destructive",
			});
			showErrorToast(error);
		},
	});

	const handleBulkUpdate = () => {
		if (selectedContactLists.length === 0) {
			toast({
				title: "No contact lists selected",
				description: "Please select at least one contact list.",
				variant: "destructive",
			});
			return;
		}

		if (!targetStatus) {
			toast({
				title: "No target status selected",
				description: "Please select a target status.",
				variant: "destructive",
			});
			return;
		}

		// Show confirmation toast
		toast({
			title: "Processing bulk update",
			description: "Updating contacts status. This may take a moment...",
		});

		bulkUpdateStatus.mutate({
			params: {},
			body: {
				contactListIds: selectedContactLists,
				sourceStatusId: sourceStatus,
				targetStatusId: targetStatus === "none" ? null : targetStatus,
			},
		});
	};

	const handleContactListToggle = (id: string) => {
		setSelectedContactLists((prev) =>
			prev.includes(id) ? prev.filter((listId) => listId !== id) : [...prev, id]
		);
	};

	const handleSelectAll = () => {
		if (!contactListsResponse?.data) return;

		if (selectedContactLists.length === contactListsResponse.data.length) {
			setSelectedContactLists([]);
		} else {
			setSelectedContactLists(contactListsResponse.data.map((list) => list.id));
		}
	};

	const isAllSelected =
		contactListsResponse?.data &&
		contactListsResponse.data.length > 0 &&
		selectedContactLists.length === contactListsResponse.data.length;

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{/* Source Status */}
				<div className="space-y-2">
					<Label className="text-sm font-medium">Source Status</Label>
					<Select
						value={sourceStatus || "all"}
						onValueChange={(value) =>
							setSourceStatus(value === "all" ? null : value)
						}
						disabled={isLoading || bulkUpdateStatus.isPending}
					>
						<SelectTrigger>
							<SelectValue placeholder="All statuses" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All statuses</SelectItem>
							<SelectItem value="none">No status</SelectItem>
							{statuses.map((status) => (
								<SelectItem key={status.id} value={status.id}>
									<div className="flex items-center gap-2">
										<div
											className="w-2 h-2 rounded-full"
											style={{ backgroundColor: status.color }}
										/>
										{status.name}
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<p className="text-xs text-muted-foreground">
						Leave empty to update contacts with any status
					</p>
				</div>

				{/* Target Status */}
				<div className="space-y-2">
					<Label className="text-sm font-medium">Target Status</Label>
					<Select
						value={targetStatus || "placeholder"}
						onValueChange={(value) =>
							setTargetStatus(value === "placeholder" ? null : value)
						}
						disabled={isLoading || bulkUpdateStatus.isPending}
					>
						<SelectTrigger>
							<SelectValue placeholder="Select a status" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="none">No status</SelectItem>
							{statuses.map((status) => (
								<SelectItem key={status.id} value={status.id}>
									<div className="flex items-center gap-2">
										<div
											className="w-2 h-2 rounded-full"
											style={{ backgroundColor: status.color }}
										/>
										{status.name}
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			{/* Contact Lists */}
			<div className="space-y-3">
				<div className="flex items-center justify-between">
					<Label className="text-sm font-medium">Select Contact Lists</Label>
					<div className="flex items-center space-x-2">
						<Checkbox
							id="select-all"
							checked={isAllSelected}
							onCheckedChange={handleSelectAll}
							disabled={isLoadingContactLists || bulkUpdateStatus.isPending}
						/>
						<Label htmlFor="select-all" className="text-xs">
							Select All
						</Label>
					</div>
				</div>

				<div className="border rounded-md divide-y max-h-[200px] overflow-y-auto">
					{isLoadingContactLists ? (
						Array(3)
							.fill(0)
							.map((_, index) => (
								<div
									key={`skeleton-${index}`}
									className="p-3 flex items-center space-x-3"
								>
									<Skeleton className="h-4 w-4" />
									<div className="space-y-2 flex-1">
										<Skeleton className="h-4 w-32" />
										<Skeleton className="h-3 w-20" />
									</div>
								</div>
							))
					) : contactListsResponse?.data?.length === 0 ? (
						<div className="p-4 text-center text-muted-foreground">
							No contact lists found
						</div>
					) : (
						contactListsResponse?.data?.map((list) => (
							<div
								key={list.id}
								className="p-3 flex items-center space-x-3 hover:bg-muted/50"
							>
								<Checkbox
									id={`list-${list.id}`}
									checked={selectedContactLists.includes(list.id)}
									onCheckedChange={() => handleContactListToggle(list.id)}
									disabled={bulkUpdateStatus.isPending}
								/>
								<div>
									<Label htmlFor={`list-${list.id}`} className="font-medium">
										{list.name}
									</Label>
									<p className="text-xs text-muted-foreground">
										{list.contactsCount} contacts
									</p>
								</div>
							</div>
						))
					)}
				</div>
			</div>

			<Button
				onClick={handleBulkUpdate}
				disabled={
					isLoading ||
					isLoadingContactLists ||
					bulkUpdateStatus.isPending ||
					selectedContactLists.length === 0 ||
					!targetStatus ||
					targetStatus === "placeholder"
				}
				className="w-full"
			>
				{bulkUpdateStatus.isPending ? (
					<>
						<Loader2 className="mr-2 h-4 w-4 animate-spin" />
						Updating...
					</>
				) : (
					"Update Status"
				)}
			</Button>
		</div>
	);
}
