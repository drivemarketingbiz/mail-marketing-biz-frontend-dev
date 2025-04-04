"use client";

import { DataTable } from "@/components/dataTable";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { VscDebugDisconnect } from "react-icons/vsc";
import ConnectEmailDialog from "./connectEmailDialog";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Badge } from "@/components/ui/badge";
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
import { Email } from "@/interfaces/email";

const columns: ColumnDef<Email>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Name
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "senderEmail",
		header: "Email",
	},
	{
		accessorKey: "smtpHost",
		header: "Host",
	},
	{
		accessorKey: "domainName",
		header: "Domain",
	},
	{
		accessorKey: "isActive",
		header: "Status",
		cell: ({ row }) => (
			<Badge variant={row.original.isActive ? "default" : "secondary"}>
				{row.original.isActive ? "Active" : "Inactive"}
			</Badge>
		),
	},
	{
		accessorKey: "isDomainVerified",
		header: "Domain Status",
		cell: ({ row }) => (
			<Badge variant={row.original.isDomainVerified ? "default" : "secondary"}>
				{row.original.isDomainVerified ? "Verified" : "Unverified"}
			</Badge>
		),
	},
	{
		accessorKey: "isDefault",
		header: "Default",
		cell: ({ row }) => (
			<Badge variant={row.original.isDefault ? "default" : "secondary"}>
				{row.original.isDefault ? "Yes" : "No"}
			</Badge>
		),
	},
];

interface ConnectedEmailsTableProps {
	emailConnections: Email[];
	isLoading: boolean;
	refetch: () => void;
}

export default function ConnectedEmailsTable({
	emailConnections,
	isLoading,
	refetch,
}: ConnectedEmailsTableProps) {
	const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [emailToDelete, setEmailToDelete] = useState<Email | null>(null);

	const { mutate: deleteEmailConnection, isPending: isDeleting } =
		useApiMutation<unknown, {}, { id: string }>(
			(params) => `/email-connections/${params.id}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Email connection deleted",
						description: "The email connection has been removed.",
					});
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const { mutate: setDefaultEmail, isPending: isSettingDefault } =
		useApiMutation<unknown, {}, { id: string }>(
			(params) => `/email-connections/${params.id}/default`,
			"PATCH",
			{
				onSuccess: () => {
					toast({
						title: "Default email updated",
						description: "The email connection has been set as default.",
					});
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	const handleDeleteConfirm = () => {
		if (emailToDelete) {
			deleteEmailConnection({ params: { id: emailToDelete.id }, body: {} });
		}
	};

	const handleSetDefault = (email: Email) => {
		setDefaultEmail({ params: { id: email.id }, body: {} });
	};

	return (
		<>
			<DataTable
				title="Connected Emails"
				action={
					<Button
						size="sm"
						icon={<VscDebugDisconnect />}
						onClick={() => setIsConnectDialogOpen(true)}
					>
						Connect Email Server
					</Button>
				}
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const email = row.original;
							return (
								<div className="flex items-center justify-end">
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
												onClick={() => navigator.clipboard.writeText(email.id)}
											>
												Copy Email ID
											</DropdownMenuItem>
											<DropdownMenuSeparator />
											{!email.isDefault && (
												<DropdownMenuItem
													onClick={() => handleSetDefault(email)}
													disabled={isSettingDefault}
												>
													Set as Default
												</DropdownMenuItem>
											)}
											<DropdownMenuItem
												onClick={() => setEmailToDelete(email)}
												disabled={isDeleting}
											>
												Delete Connection
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							);
						},
					},
				]}
				data={emailConnections}
				refresh={refetch}
				loading={isLoading}
			/>
			<ConnectEmailDialog
				isOpen={isConnectDialogOpen}
				onClose={() => setIsConnectDialogOpen(false)}
			/>
			<AlertDialog
				open={!!emailToDelete}
				onOpenChange={() => setEmailToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete the email connection{" "}
							{emailToDelete?.name}?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action will delete the email connection and cannot be undone.
							{emailToDelete?.isDefault && (
								<p className="mt-2 text-red-500">
									Warning: This is your default email connection. Deleting it
									may affect your email campaigns.
								</p>
							)}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
