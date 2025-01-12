"use client";

import React, { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface ContactList {
	id: string;
	name: string;
	status: string;
	contactsCount: number;
	verifiedContactsCount: number;
	createdAt: string;
}

interface VerifyCompletedJobsDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onVerify: (listId: string) => void;
	isVerifying: boolean;
}

const VerifyCompletedJobsDialog: React.FC<VerifyCompletedJobsDialogProps> = ({
	isOpen,
	onClose,
	onVerify,
	isVerifying,
}) => {
	const [selectedList, setSelectedList] = useState<string | null>(null);

	const {
		data: contactLists,
		isLoading,
		refetch,
	} = useApiQuery<Response<ContactList[]>>(["contact-lists"], "/contacts");

	const handleVerify = () => {
		if (selectedList) {
			onVerify(selectedList);
		}
	};

	const columns: ColumnDef<ContactList>[] = [
		{
			accessorKey: "name",
			header: "Name",
		},
		{
			accessorKey: "contactsCount",
			header: "Total Contacts",
		},
		{
			accessorKey: "verifiedContactsCount",
			header: "Verified Contacts",
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge variant="default" className="capitalize">
					{row.original.status}
				</Badge>
			),
		},
		{
			id: "actions",
			cell: ({ row }) => (
				<Button
					variant={selectedList === row.original.id ? "default" : "outline"}
					size="sm"
					onClick={() =>
						setSelectedList(
							row.original.id === selectedList ? null : row.original.id
						)
					}
				>
					{selectedList === row.original.id ? <>Unselect</> : <>Select</>}
				</Button>
			),
		},
	];

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl">
				<DialogHeader>
					<DialogTitle>Verify Contact Lists</DialogTitle>
				</DialogHeader>
				<DataTable
					title="Contact Lists"
					columns={columns}
					data={contactLists?.data ?? []}
					loading={isLoading}
					refresh={() => refetch()}
				/>
				<div className="flex justify-end mt-4">
					<Button onClick={onClose} variant="outline" className="mr-2">
						Cancel
					</Button>
					<Button
						onClick={handleVerify}
						disabled={!selectedList || isVerifying}
					>
						{isVerifying ? "Verifying..." : "Verify Selected List"}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default VerifyCompletedJobsDialog;
