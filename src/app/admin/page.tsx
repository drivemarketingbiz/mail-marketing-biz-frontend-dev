"use client";

import AdminKpiCards from "./_components/adminKpiCards";
import PageHeader from "@/components/pageheader";

export default function AdminDashboard() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader
				title="Admin Dashboard"
				description="Monitor system performance and key metrics"
			/>

			<AdminKpiCards />
		</div>
	);
}
