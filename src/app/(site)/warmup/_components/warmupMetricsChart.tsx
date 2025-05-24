"use client";

import { TimeBasedMetrics } from "@/interfaces/warmup";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Legend,
} from "recharts";
import { format } from "date-fns";
import { useChartColors } from "@/hooks/use-chart-colors";

interface WarmupMetricsChartProps {
	data: TimeBasedMetrics[];
}

export default function WarmupMetricsChart({ data }: WarmupMetricsChartProps) {
	const { lineChartColors } = useChartColors();

	const formatDate = (dateStr: string) => {
		return format(new Date(dateStr), "MMM d, yyyy");
	};

	return (
		<div className="h-[400px] w-full">
			<ResponsiveContainer width="100%" height="100%">
				<LineChart data={data}>
					<CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
					<XAxis
						dataKey="date"
						tickFormatter={formatDate}
						stroke="hsl(var(--foreground))"
					/>
					<YAxis
						yAxisId="left"
						stroke="hsl(var(--foreground))"
						tickFormatter={(value) => `${value}`}
					/>
					<YAxis
						yAxisId="right"
						orientation="right"
						stroke="hsl(var(--primary))"
						domain={[0, 10]}
						tickFormatter={(value) => `${value}`}
					/>
					<Tooltip
						contentStyle={{
							backgroundColor: "hsl(var(--background))",
							border: "1px solid hsl(var(--border))",
							borderRadius: "var(--radius)",
						}}
						labelStyle={{ color: "hsl(var(--foreground))" }}
						labelFormatter={formatDate}
					/>
					<Legend />
					<Line
						yAxisId="left"
						type="monotone"
						dataKey="emailsSent"
						name="Emails Sent"
						stroke={lineChartColors.primary}
						strokeWidth={2}
						dot={false}
					/>
					<Line
						yAxisId="left"
						type="monotone"
						dataKey="emailsOpened"
						name="Emails Opened"
						stroke={lineChartColors.secondary}
						strokeWidth={2}
						dot={false}
					/>
					<Line
						yAxisId="left"
						type="monotone"
						dataKey="emailsReplied"
						name="Emails Replied"
						stroke={lineChartColors.success}
						strokeWidth={2}
						dot={false}
					/>
					<Line
						yAxisId="right"
						type="monotone"
						dataKey="averageSpamScore"
						name="Spam Score"
						stroke={lineChartColors.danger}
						strokeWidth={2}
						dot={false}
					/>
				</LineChart>
			</ResponsiveContainer>
		</div>
	);
}
