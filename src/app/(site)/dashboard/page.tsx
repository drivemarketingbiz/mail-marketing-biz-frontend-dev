"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { TbMessageCircle } from "react-icons/tb";
import { RiContactsLine } from "react-icons/ri";
import { MdOutlineAttachEmail, MdOutlineDescription } from "react-icons/md";
import { FiMessageSquare } from "react-icons/fi";
import DistributionChart from "./_charts/distributionChart";
import ContactsDistributionChart from "./_charts/contactsDistributionChart";
import { ContactsTable } from "@/app/(site)/dashboard/_components/contactsTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import ScrapingJobsChart from "./_charts/scrappingJobsChart";

interface StatWithChange {
	count: number;
	change: number;
}

interface UserStats {
	formEntries: StatWithChange;
	conversations: StatWithChange;
	emailsSent: StatWithChange;
	smsSent: StatWithChange;
	totalContacts: StatWithChange;
}

interface Distribution {
	completed: number;
	failed: number;
	pending: number;
	running: number;
}

export default function Dashboard() {
	const { data: stats, isFetching: isFetchingStats } = useApiQuery<
		Response<UserStats>
	>(["stats"], "/users/stats");

	const { data: distribution } = useApiQuery<Response<Distribution>>(
		["distribution"],
		"/scraping-jobs/distribution"
	);

	const KPIs = [
		{
			label: "Form Entries",
			value: stats?.data.formEntries.count ?? 0,
			change: stats?.data.formEntries.change ?? 0,
			icon: MdOutlineDescription,
		},
		{
			label: "Conversations",
			value: stats?.data.conversations.count ?? 0,
			change: stats?.data.conversations.change ?? 0,
			icon: TbMessageCircle,
		},
		{
			label: "Emails Sent",
			value: stats?.data.emailsSent.count ?? 0,
			change: stats?.data.emailsSent.change ?? 0,
			icon: MdOutlineAttachEmail,
		},
		{
			label: "SMS Sent",
			value: stats?.data.smsSent.count ?? 0,
			change: stats?.data.smsSent.change ?? 0,
			icon: FiMessageSquare,
		},
		{
			label: "Total Contacts",
			value: stats?.data.totalContacts.count ?? 0,
			change: stats?.data.totalContacts.change ?? 0,
			icon: RiContactsLine,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Dashboard" />

			<iframe
				src="http://localhost:5000/api/public/forms/render/5857c9ee-f8f6-4f90-a60e-6c6ba1ce00ba"
				style={{
					width: "100%",
					border: "none",
					minHeight: "700px",
					backgroundColor: "white",
					overflow: "hidden",
				}}
				title="Schedule Your Product Demo"
				loading="lazy"
				allow="fullscreen"
			></iframe>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} loading={isFetchingStats} />
				))}
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
				<div className="lg:col-span-2">
					<ScrapingJobsChart />
				</div>
				<DistributionChart distribution={distribution?.data} />
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
				<div className="h-[400px]">
					<ContactsDistributionChart />
				</div>
				<div className="lg:col-span-2">
					<ContactsTable />
				</div>
			</div>
		</div>
	);
}
