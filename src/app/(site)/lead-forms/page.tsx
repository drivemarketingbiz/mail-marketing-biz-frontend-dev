"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdOutlineDescription, MdOutlineForum } from "react-icons/md";
import { TbMessageCircle, TbMessageDots } from "react-icons/tb";
import { FormSubmissionsChart } from "./_components/formSubmissionsChart";
import { ActiveConversationsList } from "./_components/activeConversationsList";
import { FormPerformanceMetrics } from "./_components/formPerformanceMetrics";

export default function LeadFormsDashboard() {
	const stats = {
		totalForms: 12,
		totalSubmissions: 248,
		activeConversations: 18,
		responseRate: 67,
	};

	const KPIs = [
		{
			label: "Total Forms Created",
			value: stats.totalForms,
			change: null,
			icon: MdOutlineDescription,
		},
		{
			label: "Total Submissions",
			value: stats.totalSubmissions,
			change: null,
			icon: MdOutlineForum,
		},
		{
			label: "Active Conversations",
			value: stats.activeConversations,
			change: null,
			icon: TbMessageCircle,
		},
		{
			label: "Response Rate",
			value: stats.responseRate,
			change: null,
			icon: TbMessageDots,
			suffix: "%",
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader
				title="Lead Forms"
				description="Manage and track your lead capture forms"
			/>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
				<FormSubmissionsChart />
				<FormPerformanceMetrics />
			</div>

			<div className="w-full">
				<ActiveConversationsList />
			</div>
		</div>
	);
}
