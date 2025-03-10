"use client";

import { useMemo } from "react";
import { ContactStatus } from "@/interfaces/contact";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusUsageProps {
	statuses: ContactStatus[];
	stats: { statusId: string; count: number }[];
	isLoading: boolean;
}

export default function StatusUsage({
	statuses,
	stats,
	isLoading,
}: StatusUsageProps) {
	// Process data for the chart
	const { totalContacts, chartData } = useMemo(() => {
		const total = stats.reduce((sum, stat) => sum + stat.count, 0);

		// Map stats to statuses with percentages
		const data = statuses.map((status) => {
			const stat = stats.find((s) => s.statusId === status.id);
			const count = stat ? stat.count : 0;
			const percentage = total > 0 ? (count / total) * 100 : 0;

			return {
				id: status.id,
				name: status.name,
				color: status.color,
				count,
				percentage,
			};
		});

		// Add "No Status" count
		const noStatusCount =
			stats.find((s) => s.statusId === "none" || s.statusId === null)?.count ||
			0;
		const noStatusPercentage = total > 0 ? (noStatusCount / total) * 100 : 0;

		// Sort by count (descending) and include only items with count > 0
		const sortedData = [
			...data,
			{
				id: "none",
				name: "No Status",
				color: "#e2e8f0",
				count: noStatusCount,
				percentage: noStatusPercentage,
			},
		]
			.filter((item) => item.count > 0)
			.sort((a, b) => b.count - a.count);

		return {
			totalContacts: total,
			chartData: sortedData,
		};
	}, [statuses, stats]);

	// Calculate chart segments
	const segments = useMemo(() => {
		let cumulativePercentage = 0;

		return chartData.map((item) => {
			const startPercentage = cumulativePercentage;
			cumulativePercentage += item.percentage;

			return {
				...item,
				startPercentage,
				endPercentage: cumulativePercentage,
			};
		});
	}, [chartData]);

	// Generate SVG path for each segment
	const generatePath = (startPercentage: number, endPercentage: number) => {
		const startAngle = (startPercentage / 100) * Math.PI * 2 - Math.PI / 2;
		const endAngle = (endPercentage / 100) * Math.PI * 2 - Math.PI / 2;

		const x1 = 50 + 40 * Math.cos(startAngle);
		const y1 = 50 + 40 * Math.sin(startAngle);
		const x2 = 50 + 40 * Math.cos(endAngle);
		const y2 = 50 + 40 * Math.sin(endAngle);

		const largeArcFlag = endPercentage - startPercentage > 50 ? 1 : 0;

		return `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
	};

	if (isLoading) {
		return (
			<div className="flex flex-col md:flex-row items-center gap-6 p-2">
				<Skeleton className="w-[200px] h-[200px] rounded-full" />
				<div className="space-y-2 flex-1">
					{Array(5)
						.fill(0)
						.map((_, index) => (
							<div
								key={`legend-skeleton-${index}`}
								className="flex items-center gap-2"
							>
								<Skeleton className="w-3 h-3 rounded-full" />
								<Skeleton className="h-4 w-24" />
								<Skeleton className="h-4 w-12 ml-auto" />
							</div>
						))}
				</div>
			</div>
		);
	}

	if (totalContacts === 0) {
		return (
			<div className="text-center py-8 text-muted-foreground">
				<p>
					No contact data available. Add contacts with statuses to see
					distribution.
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col md:flex-row items-center gap-6 p-2">
			{/* Pie Chart */}
			<div className="relative w-[200px] h-[200px] flex-shrink-0">
				<svg
					viewBox="0 0 100 100"
					className="w-full h-full transform -rotate-90 drop-shadow-sm"
				>
					{segments.map((segment) => (
						<path
							key={segment.id}
							d={generatePath(segment.startPercentage, segment.endPercentage)}
							fill={segment.color}
							stroke="white"
							strokeWidth="1"
							className="hover:opacity-90 transition-opacity cursor-pointer"
						/>
					))}
					{/* Center circle for donut chart effect */}
					<circle
						cx="50"
						cy="50"
						r="25"
						fill="white"
						className="drop-shadow-sm"
					/>
					<text
						x="50"
						y="48"
						textAnchor="middle"
						dominantBaseline="middle"
						className="text-xs font-medium"
						fill="#6b7280"
					>
						{totalContacts}
					</text>
					<text
						x="50"
						y="58"
						textAnchor="middle"
						dominantBaseline="middle"
						className="text-[8px]"
						fill="#9ca3af"
					>
						contacts
					</text>
				</svg>
			</div>

			{/* Legend */}
			<div className="space-y-3 flex-1 w-full">
				{segments.map((segment) => (
					<div
						key={segment.id}
						className="flex items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors"
					>
						<div
							className="w-3 h-3 rounded-full"
							style={{ backgroundColor: segment.color }}
						/>
						<span className="text-sm font-medium">{segment.name}</span>
						<div className="flex-1 border-b border-dashed border-gray-200 mx-2"></div>
						<span className="text-sm text-muted-foreground whitespace-nowrap">
							{segment.count} ({Math.round(segment.percentage)}%)
						</span>
					</div>
				))}
			</div>
		</div>
	);
}
