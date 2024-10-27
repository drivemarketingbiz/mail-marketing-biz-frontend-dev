"use client";

import { useParams } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { KPICard } from "@/components/KPICard";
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
import { Badge } from "@/components/ui/badge";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact, ScrapingJob } from "@/interfaces/job";
import { MdOutlineVerifiedUser, MdOutlineEmail } from "react-icons/md";
import { RiContactsLine } from "react-icons/ri";

const columns: ColumnDef<Contact>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Username
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
	},
	{
		accessorKey: "email",
		header: "Email",
	},
	{
		accessorKey: "isVerified",
		header: ({ column }) => {
			return (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="py-4 px-0 hover:bg-transparent"
				>
					Verified
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			);
		},
		cell: ({ row }) => (
			<Badge variant={row.original.isVerified ? "default" : "secondary"}>
				{row.original.isVerified ? "Yes" : "No"}
			</Badge>
		),
	},
];

export default function ScrapingJobDetails() {
	const params = useParams();
	const jobId = params.id as string;

	const {
		data: scrapingJob,
		isFetching: isFetchingScrapingJob,
		refetch: refetchScrapingJob,
	} = useApiQuery<Response<ScrapingJob>>(
		["scraping-job", jobId],
		`/scraping-jobs/${jobId}`
	);

	const KPIs = [
		{
			label: "Total Contacts",
			value: scrapingJob?.data.contactsScraped || 0,
			change: null,
			icon: RiContactsLine,
		},
		{
			label: "Emails Collected",
			value: scrapingJob?.data.emailsCollected || 0,
			change: null,
			icon: MdOutlineEmail,
		},
		{
			label: "Verified Emails",
			value: scrapingJob?.data.verifiedEmails || 0,
			change: null,
			icon: MdOutlineVerifiedUser,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title={`Scraping Job: ${scrapingJob?.data.username || ""}`} />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<DataTable
				title="Extracted Contacts"
				columns={[
					...columns,
					{
						id: "actions",
						cell: ({ row }) => {
							const contact = row.original;
							return (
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
											onClick={() =>
												navigator.clipboard.writeText(contact.email)
											}
										>
											Copy Email
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem>View Details</DropdownMenuItem>
										<DropdownMenuItem>Remove Contact</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							);
						},
					},
				]}
				data={scrapingJob?.data.contacts ?? []}
				refresh={refetchScrapingJob}
				loading={isFetchingScrapingJob}
			/>
		</div>
	);
}
