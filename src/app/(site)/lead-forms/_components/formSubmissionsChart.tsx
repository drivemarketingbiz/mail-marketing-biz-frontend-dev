"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, subDays } from "date-fns";
import {
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Area,
	AreaChart,
} from "recharts";

const generateDummyData = () => {
	const data = [];
	for (let i = 6; i >= 0; i--) {
		data.push({
			date: subDays(new Date(), i).toISOString(),
			submissions: Math.floor(Math.random() * 30) + 5,
		});
	}
	return data;
};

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

export function FormSubmissionsChart() {
	const stats = generateDummyData();

	const formatDate = (date: string) => {
		return format(new Date(date), "MMM d");
	};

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
