"use client";

import { DataTable } from "@/components/dataTable";
import { Button } from "@/components/ui/button";
import { ApiKey } from "@/interfaces/api-key";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Copy, Trash } from "lucide-react";
import { useState } from "react";
import NewApiKeySheet from "./newApiKeySheet";
import DeleteApiKeyDialog from "./deleteApiKeyDialog";
import { useToast } from "@/components/ui/use-toast";
import Link from "next/link";

interface ApiKeysTableProps {
	apiKeys: ApiKey[];
	isLoading: boolean;
	refetch: () => void;
}

export default function ApiKeysTable({
	apiKeys,
	isLoading,
	refetch,
}: ApiKeysTableProps) {
	const [isNewKeyOpen, setIsNewKeyOpen] = useState(false);
	const [deleteKey, setDeleteKey] = useState<ApiKey | null>(null);
	const { toast } = useToast();

	const copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied to clipboard",
			description: "API key has been copied to your clipboard",
		});
	};

	const columns: ColumnDef<ApiKey>[] = [
		{
			accessorKey: "name",
			header: "Name",
		},
		{
			accessorKey: "createdAt",
			header: "Created",
			cell: ({ row }) => formatDate(new Date(row.original.createdAt)),
		},
		{
			accessorKey: "lastUsedAt",
			header: "Last Used",
			cell: ({ row }) =>
				row.original.lastUsedAt
					? formatDate(new Date(row.original.lastUsedAt))
					: "Never",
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
			id: "actions",
			cell: ({ row }) => (
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="ghost" className="h-8 w-8 p-0">
							<MoreHorizontal className="h-4 w-4" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuItem onClick={() => copyToClipboard(row.original.key)}>
							<Copy className="mr-2 h-4 w-4" />
							Copy Key
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => setDeleteKey(row.original)}>
							<Trash className="mr-2 h-4 w-4" />
							Delete Key
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			),
		},
	];

	return (
		<>
			<DataTable
				columns={columns}
				data={apiKeys}
				loading={isLoading}
				title="API Keys"
				action={
					<div className="flex items-center gap-2">
						<Link href="/docs">
							<Button size="sm" variant="outline">
								Documentation
							</Button>
						</Link>
						<Button size="sm" onClick={() => setIsNewKeyOpen(true)}>
							Create New Key
						</Button>
					</div>
				}
			/>

			<NewApiKeySheet
				isOpen={isNewKeyOpen}
				onClose={() => setIsNewKeyOpen(false)}
				onSuccess={refetch}
			/>

			<DeleteApiKeyDialog
				apiKey={deleteKey}
				onClose={() => setDeleteKey(null)}
				onSuccess={refetch}
			/>
		</>
	);
}
