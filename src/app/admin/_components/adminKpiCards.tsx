"use client";

import { KPICard } from "@/components/KPICard";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { FaUsers, FaServer } from "react-icons/fa";
import { MdCampaign, MdContactPhone } from "react-icons/md";
import { TbMessageCircle } from "react-icons/tb";

interface AdminStats {
	totalUsers: {
		count: number;
		change: number | null;
	};
	activeCampaigns: {
		count: number;
		change: number | null;
	};
	totalContacts: {
		count: number;
		change: number | null;
	};
	systemUptime: {
		count: number;
		change: number | null;
	};
	activeConversations: {
		count: number;
		change: number | null;
	};
}

export default function AdminKpiCards() {
	const { data: adminStats, isFetching } = useApiQuery<Response<AdminStats>>(
		["admin-stats"],
		"/admin/stats"
	);

	const statsData = adminStats?.data || {
		totalUsers: { count: 0, change: null },
		activeCampaigns: { count: 0, change: null },
		totalContacts: { count: 0, change: null },
		systemUptime: { count: 0, change: null },
		activeConversations: { count: 0, change: null },
	};

	const KPIs = [
		{
			label: "Total Users",
			value: statsData.totalUsers.count,
			change: statsData.totalUsers.change,
			icon: FaUsers,
		},
		{
			label: "Active Campaigns",
			value: statsData.activeCampaigns.count,
			change: statsData.activeCampaigns.change,
			icon: MdCampaign,
		},
		{
			label: "Total Contacts",
			value: statsData.totalContacts.count,
			change: statsData.totalContacts.change,
			icon: MdContactPhone,
		},
		{
			label: "System Uptime",
			value: statsData.systemUptime.count,
			change: statsData.systemUptime.change,
			icon: FaServer,
			suffix: "%",
		},
		{
			label: "Active Conversations",
			value: statsData.activeConversations.count,
			change: statsData.activeConversations.change,
			icon: TbMessageCircle,
		},
	];

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 w-full">
			{KPIs.map((kpi, index) => (
				<KPICard kpi={kpi} key={index} loading={isFetching} />
			))}
		</div>
	);
}
