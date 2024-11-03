import { ColumnDef } from "@tanstack/react-table";
import { WarmupConfig } from "@/interfaces/warmup";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal } from "lucide-react";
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

export const columns: ColumnDef<WarmupConfig>[] = [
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
		accessorKey: "fromEmail",
		header: "Email",
	},
	{
		accessorKey: "currentVolume",
		header: "Current Volume",
		cell: ({ row }) => (
			<span>
				{row.original.currentVolume}/{row.original.targetVolume} emails/day
			</span>
		),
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
			const canPause = config.status === "active";
			const canResume = config.status === "paused";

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
							{canPause && <DropdownMenuItem>Pause Warmup</DropdownMenuItem>}
							{canResume && <DropdownMenuItem>Resume Warmup</DropdownMenuItem>}
							<DropdownMenuItem>Edit Config</DropdownMenuItem>
							<DropdownMenuItem
								className="text-destructive"
								disabled={config.status === "active"}
							>
								Delete Config
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			);
		},
	},
];
