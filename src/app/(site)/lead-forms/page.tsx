"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdOutlineDescription, MdOutlineForum } from "react-icons/md";
import { TbMessageCircle, TbMessageDots } from "react-icons/tb";
import { FormSubmissionsChart } from "./_components/formSubmissionsChart";
import { ActiveConversationsList } from "./_components/activeConversationsList";
import { FormPerformanceMetrics } from "./_components/formPerformanceMetrics";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

interface FormStats {
	totalFormsCreated: number;
	totalSubmissions: number;
	activeConversations: number;
	responseRate: number;
}

interface RecentSubmissions {
	date: string;
	submissions: number;
}

export default function LeadFormsDashboard() {
	const { data: formStats, isFetching: isFetchingFormStats } = useApiQuery<
		Response<FormStats>
	>(["lead-forms"], "/forms/stats");
	const { data: recentSubmissions, isFetching: isFetchingRecentSubmissions } =
		useApiQuery<
			Response<{
				data: RecentSubmissions[];
			}>
		>(["recent-submissions"], "/forms/stats/recent-submissions");

	const KPIs = [
		{
			label: "Total Forms Created",
			value: formStats?.data?.totalFormsCreated ?? 0,
			change: null,
			icon: MdOutlineDescription,
		},
		{
			label: "Total Submissions",
			value: formStats?.data?.totalSubmissions ?? 0,
			change: null,
			icon: MdOutlineForum,
		},
		{
			label: "Active Conversations",
			value: formStats?.data?.activeConversations ?? 0,
			change: null,
			icon: TbMessageCircle,
		},
		{
			label: "Response Rate",
			value: formStats?.data?.responseRate ?? 0,
			change: null,
			icon: TbMessageDots,
			suffix: "%",
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="w-full flex items-center justify-between">
				<PageHeader
					title="Lead Forms"
					description="Manage and track your lead capture forms"
				/>
				<Link href="/lead-forms/builder">
					<Button className="flex items-center gap-2">
						<PlusIcon className="h-4 w-4" />
						Create Form
					</Button>
				</Link>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} loading={isFetchingFormStats} />
				))}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
				<FormSubmissionsChart
					recentSubmissions={recentSubmissions?.data?.data ?? []}
					loading={isFetchingRecentSubmissions}
				/>
				<FormPerformanceMetrics />
			</div>

			<div className="w-full">
				<ActiveConversationsList />
			</div>
		</div>
	);
}
