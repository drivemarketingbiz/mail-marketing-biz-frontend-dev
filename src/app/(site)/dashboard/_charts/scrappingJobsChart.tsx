"use client";

import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	Area,
	Legend,
} from "recharts";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipLoader } from "react-spinners";

const data = [
	{ date: "2024-01-01", totalJobs: 100, totalCompleted: 10 },
	{ date: "2024-01-02", totalJobs: 1200, totalCompleted: 20 },
	{ date: "2024-01-03", totalJobs: 300, totalCompleted: 30 },
	{ date: "2024-01-04", totalJobs: 1400, totalCompleted: 40 },
	{ date: "2024-01-05", totalJobs: 500, totalCompleted: 50 },
	{ date: "2024-01-06", totalJobs: 600, totalCompleted: 60 },
	{ date: "2024-01-07", totalJobs: 0, totalCompleted: 70 },
];

const ScrapingJobsChart = () => {
	return (
		<Card className="w-full h-full">
			<CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
				<CardTitle>Scraping Jobs</CardTitle>
				<Select value="weekly" onValueChange={(value) => {}}>
					<SelectTrigger className="w-[180px]">
						<SelectValue placeholder="Select time range" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="daily">Daily</SelectItem>
						<SelectItem value="weekly">Weekly</SelectItem>
						<SelectItem value="monthly">Monthly</SelectItem>
					</SelectContent>
				</Select>
			</CardHeader>
			<CardContent>
				{false ? (
					<div className="flex justify-center items-center h-[200px] sm:h-[300px]">
						<ClipLoader size={30} />
					</div>
				) : (
					<div className="w-full h-[200px] sm:h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={data}>
								<CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
								<XAxis
									dataKey="date"
									tick={{ fontSize: 12 }}
									tickFormatter={(value) => value.split(",")[0]}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									yAxisId="left"
									tick={{ fontSize: 12 }}
									tickFormatter={(value) => `${value}`}
									stroke="hsl(var(--foreground))"
								/>
								<YAxis
									yAxisId="right"
									orientation="right"
									tick={{ fontSize: 12 }}
									stroke="#72BF78"
								/>
								<Tooltip
									contentStyle={{
										backgroundColor: "hsl(var(--background))",
										border: "1px solid hsl(var(--border))",
										borderRadius: "var(--radius)",
									}}
									labelStyle={{ color: "hsl(var(--foreground))" }}
								/>
								<Legend />
								<defs>
									<linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
										<stop
											offset="5%"
											stopColor="hsl(var(--primary))"
											stopOpacity={0.8}
										/>
										<stop
											offset="95%"
											stopColor="hsl(var(--primary))"
											stopOpacity={0}
										/>
									</linearGradient>
								</defs>
								<Area
									yAxisId="left"
									type="monotone"
									dataKey="totalJobs"
									name="Total Jobs"
									stroke="hsl(var(--primary))"
									fillOpacity={1}
									fill="url(#colorSales)"
								/>
								<Line
									yAxisId="left"
									type="monotone"
									dataKey="totalJobs"
									name="Total Jobs"
									stroke="hsl(var(--primary))"
									strokeWidth={2}
									dot={false}
									activeDot={{ r: 8, fill: "hsl(var(--primary))" }}
								/>
							</LineChart>
						</ResponsiveContainer>
					</div>
				)}
			</CardContent>
		</Card>
	);
};

export default ScrapingJobsChart;
