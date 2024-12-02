import { ColumnDef } from "@tanstack/react-table";
import { WarmupConfig } from "@/interfaces/warmup";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

export const createColumns = (
	setConfigToDelete: (config: WarmupConfig | null) => void
): ColumnDef<WarmupConfig>[] => [
	{
		accessorKey: "fromEmail",
		header: "Email",
	},
	{
		accessorKey: "startingVolume",
		header: "Starting Volume",
		cell: ({ row }) => <span>{row.original.startingVolume} emails/day</span>,
	},
	{
		accessorKey: "targetVolume",
		header: "Target Volume",
		cell: ({ row }) => <span>{row.original.targetVolume} emails/day</span>,
	},
	{
		accessorKey: "increasePercentage",
		header: "Increase Percentage",
		cell: ({ row }) => <span>{row.original.increasePercentage}%</span>,
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge
				variant={
					row.original.status === "completed"
						? "default"
						: row.original.status === "active"
						? "secondary"
						: row.original.status === "failed"
						? "destructive"
						: "outline"
				}
				className="capitalize"
			>
				{row.original.status.replace(/_/g, " ")}
			</Badge>
		),
	},
	{
		id: "actions",
		cell: ({ row }) => {
			const config = row.original;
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
								onClick={() => navigator.clipboard.writeText(config.id)}
							>
								Copy Config ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<Link href={`/warmup/${config.id}`}>
								<DropdownMenuItem>View Details</DropdownMenuItem>
							</Link>
							<DropdownMenuItem
								onClick={() => setConfigToDelete(config)}
								className="text-destructive"
							>
								Delete Warmup
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			);
		},
	},
];
