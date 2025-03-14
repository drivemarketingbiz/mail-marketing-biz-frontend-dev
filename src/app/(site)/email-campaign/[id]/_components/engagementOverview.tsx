"use client";

import { Card } from "@/components/ui/card";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
} from "recharts";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

interface EngagementOverviewProps {
	campaignId: string;
}

interface EngagementData {
	totalOpens: number;
	uniqueOpens: number;
	totalClicks: number;
	uniqueClicks: number;
	totalReplies: number;
}

const EngagementOverview = ({ campaignId }: EngagementOverviewProps) => {
	const { data, isLoading } = useApiQuery<Response<EngagementData>>(
		["campaign-engagement", campaignId],
		`/email-campaigns/${campaignId}/engagement`
	);

	const getChartData = () => {
		if (isLoading || !data?.data) {
			return [
				{ name: "Opens", total: 0, unique: 0 },
				{ name: "Clicks", total: 0, unique: 0 },
				{ name: "Replies", total: 0, unique: 0 },
			];
		}

		return [
			{
				name: "Opens",
				total: data.data.totalOpens || 0,
				unique: data.data.uniqueOpens || 0,
			},
			{
				name: "Clicks",
				total: data.data.totalClicks || 0,
				unique: data.data.uniqueClicks || 0,
			},
			{
				name: "Replies",
				total: data.data.totalReplies || 0,
				unique: data.data.totalReplies || 0, // Replies are always unique
			},
		];
	};

	return (
		<Card className="p-6 w-full">
			<h3 className="text-lg font-semibold mb-4">Engagement Overview</h3>
			{isLoading ? (
				<div className="h-[300px] bg-muted/20 flex items-center justify-center">
					<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
				</div>
			) : (
				<div className="h-[300px]">
					<ResponsiveContainer width="100%" height="100%">
						<BarChart data={getChartData()}>
							<CartesianGrid strokeDasharray="3 3" />
							<XAxis dataKey="name" />
							<YAxis />
							<Tooltip />
							<Bar dataKey="total" fill="hsl(var(--primary))" name="Total" />
							<Bar
								dataKey="unique"
								fill="hsl(var(--primary) / 0.5)"
								name="Unique"
							/>
						</BarChart>
					</ResponsiveContainer>
				</div>
			)}
		</Card>
	);
};

export default EngagementOverview;
