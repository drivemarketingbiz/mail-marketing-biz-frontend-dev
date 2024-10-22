"use client";

import React from "react";
import {
	PieChart,
	Pie,
	Cell,
	ResponsiveContainer,
	Legend,
	Tooltip,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const data = [
	{ name: "Verified", value: 400 },
	{ name: "Not Verified", value: 300 },
];

const COLORS = ["#1C7C54", "#B1CF5F"];

const ContactsDistributionChart: React.FC = () => {
	return (
		<Card className="w-full h-full">
			<CardHeader>
				<CardTitle>Contacts Distribution</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="w-full h-[200px] sm:h-[300px]">
					<ResponsiveContainer width="100%" height="100%">
						<PieChart>
							<Pie
								data={data}
								cx="50%"
								cy="50%"
								labelLine={false}
								outerRadius={80}
								fill="#8884d8"
								dataKey="value"
								label={({ name, percent }) =>
									`${name} ${(percent * 100).toFixed(0)}%`
								}
							>
								{data.map((entry, index) => (
									<Cell
										key={`cell-${index}`}
										fill={COLORS[index % COLORS.length]}
									/>
								))}
							</Pie>
							<Tooltip />
							<Legend />
						</PieChart>
					</ResponsiveContainer>
				</div>
			</CardContent>
		</Card>
	);
};

export default ContactsDistributionChart;
