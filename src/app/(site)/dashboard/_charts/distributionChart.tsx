"use client";

import React, { PureComponent } from "react";
import {
	Radar,
	RadarChart,
	PolarGrid,
	PolarAngleAxis,
	PolarRadiusAxis,
	ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
	{
		jobType: "Completed",
		total: 100,
		completed: 40,
	},
	{
		jobType: "Running",
		total: 50,
		completed: 40,
	},
	{
		jobType: "Failed",
		total: 100,
		completed: 100,
	},
	{
		jobType: "Cancelled",
		total: 120,
		completed: 110,
	},
];

export default class DistributionChart extends PureComponent {
	static demoUrl =
		"https://codesandbox.io/s/pie-chart-with-customized-label-dlhhj";

	render() {
		return (
			<Card className="w-full h-full">
				<CardHeader>
					<CardTitle>Scraping Jobs Distribution</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="w-full h-[200px] sm:h-[300px]">
						<ResponsiveContainer width="100%" height="100%">
							<RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
								<PolarGrid />
								<PolarAngleAxis dataKey="jobType" />
								<PolarRadiusAxis />
								<Radar
									name="Mike"
									dataKey="total"
									stroke="#1C7C54"
									fill="#1C7C54"
									fillOpacity={0.6}
								/>
							</RadarChart>
						</ResponsiveContainer>
					</div>
				</CardContent>
			</Card>
		);
	}
}
