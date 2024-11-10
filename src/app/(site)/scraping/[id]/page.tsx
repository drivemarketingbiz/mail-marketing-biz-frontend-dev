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
import Link from "next/link";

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
		accessorKey: "linkedinMetadata.position",
		header: "Position",
		cell: ({ row }) => row.original.linkedinMetadata?.position || "-",
	},
	{
		accessorKey: "linkedinMetadata.company",
		header: "Company",
		cell: ({ row }) => row.original.linkedinMetadata?.company || "-",
	},
	{
		accessorKey: "linkedinMetadata.country",
		header: "Country",
		cell: ({ row }) => row.original.linkedinMetadata?.country || "-",
	},
	{
		accessorKey: "linkedinMetadata.linkedin",
		header: "LinkedIn URL",
		cell: ({ row }) => {
			const linkedin = row.original.linkedinMetadata?.linkedin;
			return linkedin ? (
				<a
					href={linkedin}
					target="_blank"
					rel="noopener noreferrer"
					className="text-primary hover:underline"
				>
					View Profile
				</a>
			) : (
				"-"
			);
		},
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

	// Check if any contact has LinkedIn metadata
	const hasLinkedInData = scrapingJob?.data.contacts?.some(
		(contact) => contact.linkedinMetadata
	);

	// Base columns that are always shown
	const baseColumns: ColumnDef<Contact>[] = [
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

	// LinkedIn specific columns
	const linkedInColumns: ColumnDef<Contact>[] = [
		{
			accessorKey: "linkedinMetadata.position",
			header: "Position",
			cell: ({ row }) => row.original.linkedinMetadata?.position || "-",
		},
		{
			accessorKey: "linkedinMetadata.company",
			header: "Company",
			cell: ({ row }) => row.original.linkedinMetadata?.company || "-",
		},
		{
			accessorKey: "linkedinMetadata.country",
			header: "Country",
			cell: ({ row }) => row.original.linkedinMetadata?.country || "-",
		},
		{
			accessorKey: "linkedinMetadata.linkedin",
			header: "LinkedIn URL",
			cell: ({ row }) => {
				const linkedin = row.original.linkedinMetadata?.linkedin;
				return linkedin ? (
					<a
						href={linkedin}
						target="_blank"
						rel="noopener noreferrer"
						className="text-primary hover:underline"
					>
						View Profile
					</a>
				) : (
					"-"
				);
			},
		},
	];

	// Action column
	const actionColumn: ColumnDef<Contact> = {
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
							onClick={() => navigator.clipboard.writeText(contact.email)}
						>
							Copy Email
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem>
							<Link href={`/contacts/${contact.id}`} className="w-full">
								View Details
							</Link>
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	};

	// Combine columns based on whether LinkedIn data exists
	const finalColumns = [
		...baseColumns,
		...(hasLinkedInData ? linkedInColumns : []),
		actionColumn,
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
				columns={finalColumns}
				data={scrapingJob?.data.contacts ?? []}
				refresh={refetchScrapingJob}
				loading={isFetchingScrapingJob}
			/>
		</div>
	);
}
