"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	PieChart,
	Pie,
	Cell,
	ResponsiveContainer,
	Tooltip,
	Legend,
} from "recharts";

const dummyPerformance = [
	{ name: "Completed", value: 45 },
	{ name: "In Progress", value: 30 },
	{ name: "Abandoned", value: 15 },
	{ name: "Failed", value: 10 },
];

const COLORS = [
	"hsl(var(--success))",
	"hsl(var(--primary))",
	"hsl(var(--warning))",
	"hsl(var(--destructive))",
];

const CustomTooltip = ({ active, payload }: any) => {
	if (active && payload && payload.length) {
		return (
			<div className="bg-background border rounded-lg shadow-lg p-3">
				<p className="font-medium text-sm">{payload[0].name}</p>
				<p className="text-primary font-semibold">{payload[0].value}%</p>
			</div>
		);
	}
	return null;
};

const renderCustomizedLabel = ({
	cx,
	cy,
	midAngle,
	innerRadius,
	outerRadius,
	percent,
}: any) => {
	const RADIAN = Math.PI / 180;
	const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
	const x = cx + radius * Math.cos(-midAngle * RADIAN);
	const y = cy + radius * Math.sin(-midAngle * RADIAN);

	return (
		<text
			x={x}
			y={y}
			fill="hsl(var(--foreground))"
			textAnchor={x > cx ? "start" : "end"}
			dominantBaseline="central"
			className="text-xs font-medium"
		>
			{`${(percent * 100).toFixed(0)}%`}
		</text>
	);
};

export function FormPerformanceMetrics() {
	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>Form Performance</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="h-[300px]">
					<ResponsiveContainer width="100%" height="100%">
						<PieChart>
							<Pie
								data={dummyPerformance}
								cx="50%"
								cy="50%"
								labelLine={false}
								outerRadius={100}
								fill="#8884d8"
								dataKey="value"
								label={renderCustomizedLabel}
							>
								{dummyPerformance.map((entry, index) => (
									<Cell
										key={`cell-${index}`}
										fill={COLORS[index % COLORS.length]}
										strokeWidth={2}
										stroke="hsl(var(--background))"
									/>
								))}
							</Pie>
							<Tooltip content={<CustomTooltip />} />
							<Legend
								verticalAlign="bottom"
								height={36}
								iconType="circle"
								formatter={(value) => (
									<span className="text-sm text-muted-foreground">{value}</span>
								)}
							/>
						</PieChart>
					</ResponsiveContainer>
				</div>
			</CardContent>
		</Card>
	);
}
