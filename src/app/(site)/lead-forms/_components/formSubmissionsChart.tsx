"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import {
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Area,
	AreaChart,
} from "recharts";
import { TrendingUp } from "lucide-react";

const CustomTooltip = ({ active, payload, label }: any) => {
	if (active && payload && payload.length) {
		return (
			<div className="bg-background border rounded-lg shadow-lg p-3">
				<p className="font-medium text-sm">
					{format(new Date(label), "MMM d, yyyy")}
				</p>
				<p className="text-primary font-semibold">
					{payload[0].value} Submissions
				</p>
			</div>
		);
	}
	return null;
};

interface RecentSubmissions {
	date: string;
	submissions: number;
}

export function FormSubmissionsChart({
	recentSubmissions,
	loading,
}: {
	recentSubmissions: RecentSubmissions[] | undefined;
	loading: boolean;
}) {
	const stats = recentSubmissions ?? [];

	// Check if all submissions are 0
	const hasNoSubmissions =
		stats.length > 0 && stats.every((day) => day.submissions === 0);

	const formatDate = (date: string) => {
		return format(new Date(date), "MMM d");
	};

	if (
		!loading &&
		(!recentSubmissions || recentSubmissions.length === 0 || hasNoSubmissions)
	) {
		return (
			<Card className="w-full">
				<CardHeader>
					<CardTitle>Recent Form Submissions</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="h-[300px] flex flex-col items-center justify-center">
						<div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
							<TrendingUp className="w-8 h-8" />
						</div>
						<h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
						<p className="text-sm text-muted-foreground text-center max-w-sm">
							Once your forms start receiving submissions, you'll see the data
							visualized here
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>Recent Form Submissions</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="h-[300px]">
					<ResponsiveContainer width="100%" height="100%">
						<AreaChart data={stats}>
							<defs>
								<linearGradient
									id="colorSubmissions"
									x1="0"
									y1="0"
									x2="0"
									y2="1"
								>
									<stop
										offset="5%"
										stopColor="hsl(var(--primary))"
										stopOpacity={0.2}
									/>
									<stop
										offset="95%"
										stopColor="hsl(var(--primary))"
										stopOpacity={0}
									/>
								</linearGradient>
							</defs>
							<CartesianGrid
								strokeDasharray="3 3"
								className="stroke-muted"
								vertical={false}
							/>
							<XAxis
								dataKey="date"
								tickFormatter={formatDate}
								stroke="hsl(var(--foreground))"
								tick={{ fontSize: 12 }}
								tickLine={false}
								axisLine={false}
							/>
							<YAxis
								stroke="hsl(var(--foreground))"
								tick={{ fontSize: 12 }}
								tickLine={false}
								axisLine={false}
								tickFormatter={(value) => `${value}`}
							/>
							<Tooltip content={<CustomTooltip />} />
							<Area
								type="monotone"
								dataKey="submissions"
								stroke="hsl(var(--primary))"
								strokeWidth={2}
								fill="url(#colorSubmissions)"
								dot={false}
								activeDot={{
									r: 6,
									fill: "hsl(var(--primary))",
									stroke: "hsl(var(--background))",
									strokeWidth: 2,
								}}
							/>
						</AreaChart>
					</ResponsiveContainer>
				</div>
			</CardContent>
		</Card>
	);
}
