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
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent } from "@/components/ui/dialog";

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
	const [reactivatingEmail, setReactivatingEmail] = useState<Email | null>(
		null
	);
	const [reactivationStatus, setReactivationStatus] = useState<
		"testing" | "success" | "error"
	>("testing");
	const [progressValue, setProgressValue] = useState(10);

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

	const { mutate: reactivateConnection, isPending: isReactivating } =
		useApiMutation<unknown, {}, { id: string }>(
			(params) => `/email-connections/${params.id}/reactivate`,
			"POST",
			{
				onSuccess: () => {
					setReactivationStatus("success");
					setProgressValue(100);

					// Delay closing the modal to show the success state
					setTimeout(() => {
						setReactivatingEmail(null);
						setReactivationStatus("testing");
						setProgressValue(10);

						toast({
							title: "Connection reactivated",
							description:
								"The email connection has been successfully reactivated.",
						});
						refetch();
					}, 1500);
				},
				onError: (error) => {
					setReactivationStatus("error");
					setProgressValue(100);

					// Keep the error state visible a bit longer
					setTimeout(() => {
						setReactivatingEmail(null);
						setReactivationStatus("testing");
						setProgressValue(10);
						showErrorToast(error);
					}, 1500);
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

	const handleReactivate = (email: Email) => {
		setReactivatingEmail(email);

		// Simulate progress while waiting for the connection test
		const interval = setInterval(() => {
			setProgressValue((prev) => {
				const increment = Math.floor(Math.random() * 15) + 5;
				const newValue = Math.min(prev + increment, 90);
				return newValue;
			});
		}, 700);

		// Clean up interval when component unmounts or modal closes
		setTimeout(() => {
			clearInterval(interval);
			reactivateConnection({ params: { id: email.id }, body: {} });
		}, 1000);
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
											{!email.isActive && (
												<DropdownMenuItem
													onClick={() => handleReactivate(email)}
													disabled={isReactivating}
												>
													Reactivate Connection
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

			{/* Reactivation Modal */}
			<Dialog
				open={!!reactivatingEmail}
				onOpenChange={() => {
					if (!isReactivating && reactivationStatus !== "success") {
						setReactivatingEmail(null);
						setReactivationStatus("testing");
						setProgressValue(10);
					}
				}}
			>
				<DialogContent className="sm:max-w-md">
					<div className="space-y-6 py-4 text-center">
						<h3 className="text-lg font-medium">
							{reactivationStatus === "testing" && "Testing Connection"}
							{reactivationStatus === "success" && "Connection Restored!"}
							{reactivationStatus === "error" && "Connection Failed"}
						</h3>

						<div className="flex flex-col items-center justify-center gap-4">
							{reactivationStatus === "testing" && (
								<div className="relative h-24 w-24 flex items-center justify-center">
									<div className="absolute inset-0 rounded-full border-4 border-muted animate-pulse"></div>
									<Loader2 className="h-12 w-12 text-primary animate-spin" />
								</div>
							)}

							{reactivationStatus === "success" && (
								<CheckCircle2 className="h-24 w-24 text-green-500" />
							)}

							{reactivationStatus === "error" && (
								<XCircle className="h-24 w-24 text-red-500" />
							)}

							<Progress value={progressValue} className="w-full" />

							<p className="text-sm text-gray-500">
								{reactivationStatus === "testing" &&
									"Testing connection to " +
										reactivatingEmail?.smtpHost +
										"..."}
								{reactivationStatus === "success" &&
									"Connection to " +
										reactivatingEmail?.smtpHost +
										" was successful!"}
								{reactivationStatus === "error" &&
									"Could not validate credentials. Please update them and try again."}
							</p>

							{reactivationStatus === "testing" && (
								<p className="text-xs text-muted-foreground">
									Verifying SMTP settings and checking IMAP credentials...
								</p>
							)}

							{reactivationStatus === "success" && (
								<p className="text-xs text-muted-foreground">
									You can now resume your paused campaigns and warmups.
								</p>
							)}
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}
