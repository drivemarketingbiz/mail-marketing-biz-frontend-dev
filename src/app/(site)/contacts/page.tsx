"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { GoUnverified } from "react-icons/go";
import { RiProgress8Fill } from "react-icons/ri";
import { MdOutlineVerifiedUser } from "react-icons/md";
import { ContactsTable } from "./_components/contactsTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Button } from "@/components/ui/button";
import { TagIcon } from "lucide-react";
import Link from "next/link";

interface ContactStats {
	totalContactLists: {
		change: number;
		count: number;
	};
	unverifiedContacts: {
		change: number;
		count: number;
	};
	verifiedContacts: {
		change: number;
		count: number;
	};
}

export default function Contacts() {
	const { data: contactsStats } = useApiQuery<Response<ContactStats>>(
		["contacts-stats"],
		"/contacts/stats"
	);

	const KPIs = [
		{
			label: "Total contact list",
			value: contactsStats?.data.totalContactLists.count ?? 0,
			change: contactsStats?.data.totalContactLists.change ?? 0,
			icon: RiProgress8Fill,
		},
		{
			label: "Unverified Contacts",
			value: contactsStats?.data.unverifiedContacts.count ?? 0,
			change: contactsStats?.data.unverifiedContacts.change ?? 0,
			icon: GoUnverified,
		},
		{
			label: "Verified Contacts",
			value: contactsStats?.data.verifiedContacts.count ?? 0,
			change: contactsStats?.data.verifiedContacts.change ?? 0,
			icon: MdOutlineVerifiedUser,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
				<PageHeader title="Contacts" className="mb-0" />
				<div className="flex gap-2">
					<Link href="/contacts/status-management">
						<Button
							variant="outline"
							size="sm"
							className="flex items-center gap-2"
						>
							<TagIcon className="h-4 w-4" />
							Status Management
						</Button>
					</Link>
				</div>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<ContactsTable />
		</div>
	);
}
