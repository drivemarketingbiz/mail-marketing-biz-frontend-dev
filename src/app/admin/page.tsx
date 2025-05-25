"use client";

import AdminKpiCards from "./_components/adminKpiCards";
import PageHeader from "@/components/pageheader";
import UserGrowthChart from "./_charts/userGrowthChart";
import SystemActivityChart from "./_charts/systemActivityChart";
import UserDistributionChart from "./_charts/userDistributionChart";
import CampaignPerformanceChart from "./_charts/campaignPerformanceChart";
import SystemHealthChart from "./_charts/systemHealthChart";

export default function AdminDashboard() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader
				title="Admin Dashboard"
				description="Monitor system performance and key metrics"
			/>

			<AdminKpiCards />

			<div className="w-full space-y-6">
				<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
					<UserGrowthChart />
					<SystemActivityChart />
				</div>

				<UserDistributionChart />

				<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
					<CampaignPerformanceChart />
					<SystemHealthChart />
				</div>
			</div>
		</div>
	);
}
