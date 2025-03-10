"use client";

import { useMemo, useState } from "react";
import { ContactStatus } from "@/interfaces/contact";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { PieChartIcon, InfoIcon } from "lucide-react";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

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
	const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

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

	// Helper function to determine if a color is dark (for text contrast)
	const isDarkColor = (color: string): boolean => {
		// Convert hex to RGB
		const hex = color.replace("#", "");
		const r = parseInt(hex.substring(0, 2), 16);
		const g = parseInt(hex.substring(2, 4), 16);
		const b = parseInt(hex.substring(4, 6), 16);

		// Calculate luminance
		const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

		// Return true if the color is dark
		return luminance < 0.5;
	};

	if (isLoading) {
		return (
			<div className="flex flex-col items-center gap-6 p-4">
				<Skeleton className="w-[200px] h-[200px] rounded-full" />
				<div className="space-y-2 w-full">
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
				<PieChartIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
				<p>
					No contact data available. Add contacts with statuses to see
					distribution.
				</p>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col lg:flex-row items-center gap-8">
				{/* Pie Chart */}
				<div className="relative w-[200px] h-[200px] flex-shrink-0 mx-auto">
					<svg
						viewBox="0 0 100 100"
						className="w-full h-full transform -rotate-90 drop-shadow-md"
					>
						{segments.map((segment) => (
							<path
								key={segment.id}
								d={generatePath(segment.startPercentage, segment.endPercentage)}
								fill={segment.color}
								stroke="white"
								strokeWidth="1"
								className="transition-opacity duration-200"
								style={{
									opacity:
										hoveredSegment === segment.id || hoveredSegment === null
											? 1
											: 0.5,
								}}
								onMouseEnter={() => setHoveredSegment(segment.id)}
								onMouseLeave={() => setHoveredSegment(null)}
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
							y="46"
							textAnchor="middle"
							dominantBaseline="middle"
							className="text-sm font-medium"
							fill="#6b7280"
						>
							{totalContacts.toLocaleString()}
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
					<div className="flex items-center justify-between mb-2">
						<h3 className="text-sm font-medium">Status Distribution</h3>
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger asChild>
									<InfoIcon className="h-4 w-4 text-muted-foreground" />
								</TooltipTrigger>
								<TooltipContent>
									<p className="text-xs max-w-[200px]">
										Hover over segments in the chart or legend items to
										highlight them.
									</p>
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>

					{segments.map((segment) => (
						<div
							key={segment.id}
							className="flex flex-wrap items-center gap-2 p-2 rounded-md hover:bg-muted transition-colors cursor-pointer"
							style={{
								backgroundColor:
									hoveredSegment === segment.id
										? `${segment.color}20`
										: "transparent",
							}}
							onMouseEnter={() => setHoveredSegment(segment.id)}
							onMouseLeave={() => setHoveredSegment(null)}
						>
							<div className="flex items-center gap-2 min-w-[120px]">
								<div
									className="w-4 h-4 rounded-full"
									style={{ backgroundColor: segment.color }}
								/>
								<span className="font-medium truncate">{segment.name}</span>
							</div>

							<div className="flex-1 border-b border-dashed border-gray-200 mx-2 hidden sm:block"></div>

							<div className="flex items-center gap-2 ml-auto">
								<Badge
									variant="outline"
									className="font-normal text-xs whitespace-nowrap"
								>
									{segment.count.toLocaleString()}
								</Badge>
								<Badge
									className="font-normal text-xs whitespace-nowrap"
									style={{
										backgroundColor: segment.color,
										color: isDarkColor(segment.color) ? "white" : "black",
									}}
								>
									{Math.round(segment.percentage)}%
								</Badge>
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Distribution insights */}
			{segments.length > 1 && (
				<div className="bg-muted/50 rounded-lg p-4 mt-2">
					<h4 className="font-medium mb-2">Distribution Insights</h4>
					<ul className="space-y-1 text-sm">
						<li>
							• Most common status:{" "}
							<span className="font-medium">{segments[0].name}</span> (
							{Math.round(segments[0].percentage)}%)
						</li>
						{segments.length > 2 && (
							<li>
								• Least common status:{" "}
								<span className="font-medium">
									{segments[segments.length - 1].name}
								</span>{" "}
								({Math.round(segments[segments.length - 1].percentage)}%)
							</li>
						)}
						{segments.find((s) => s.id === "none") && (
							<li>
								• {segments.find((s) => s.id === "none")?.count} contacts have
								no status assigned
							</li>
						)}
					</ul>
				</div>
			)}
		</div>
	);
}
