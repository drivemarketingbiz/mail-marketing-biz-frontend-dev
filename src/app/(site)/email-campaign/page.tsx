"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll } from "react-icons/md";
import { RiCloseCircleLine } from "react-icons/ri";
import { MdOutlineSchedule } from "react-icons/md";
import { RiProgress8Fill } from "react-icons/ri";
import CampaignsTable from "./_components/campaignsTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { EmailCampaign } from "@/interfaces/email-campaign";

export default function EmailCampaignPage() {
	const {
		data: campaigns,
		isFetching,
		refetch,
	} = useApiQuery<Response<EmailCampaign[]>>(
		["email-campaigns"],
		"/email-campaigns"
	);

	const campaignStats = {
		total: campaigns?.data?.length || 0,
		scheduled:
			campaigns?.data?.filter((c) => c.status === "scheduled").length || 0,
		completed:
			campaigns?.data?.filter((c) => c.status === "completed").length || 0,
		failed: campaigns?.data?.filter((c) => c.status === "failed").length || 0,
	};

	const KPIs = [
		{
			label: "Total campaigns",
			value: campaignStats.total,
			change: null,
			icon: RiProgress8Fill,
		},
		{
			label: "Scheduled Campaign",
			value: campaignStats.scheduled,
			change: null,
			icon: MdOutlineSchedule,
		},
		{
			label: "Completed Campaign",
			value: campaignStats.completed,
			change: null,
			icon: MdDoneAll,
		},
		{
			label: "Failed Campaign",
			value: campaignStats.failed,
			change: null,
			icon: RiCloseCircleLine,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Email Campaign" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard key={index} kpi={kpi} loading={isFetching} />
				))}
			</div>

			<CampaignsTable
				campaigns={campaigns?.data ?? []}
				isLoading={isFetching}
				refetch={refetch}
			/>
		</div>
	);
}
