"use client";

import { useMemo } from "react";
import { ContactStatus } from "@/interfaces/contact";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from "lucide-react";

interface StatusStatsProps {
	statuses: ContactStatus[];
	stats: { statusId: string; count: number }[];
	isLoading: boolean;
}

export default function StatusStats({
	statuses,
	stats,
	isLoading,
}: StatusStatsProps) {
	// Calculate total contacts and prepare data for display
	const { totalContacts, statusData } = useMemo(() => {
		const total = stats.reduce((sum, stat) => sum + stat.count, 0);

		// Map stats to statuses with percentages
		const data = statuses.map((status) => {
			const stat = stats.find((s) => s.statusId === status.id);
			const count = stat ? stat.count : 0;
			const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

			return {
				...status,
				count,
				percentage,
			};
		});

		// Add "No Status" count
		const noStatusCount =
			stats.find((s) => s.statusId === "none" || s.statusId === null)?.count ||
			0;
		const noStatusPercentage =
			total > 0 ? Math.round((noStatusCount / total) * 100) : 0;

		// Sort by count (descending)
		const sortedData = [
			...data,
			{
				id: "none",
				name: "No Status",
				color: "#e2e8f0",
				createdAt: "",
				updatedAt: "",
				count: noStatusCount,
				percentage: noStatusPercentage,
			},
		].sort((a, b) => b.count - a.count);

		return {
			totalContacts: total,
			statusData: sortedData,
		};
	}, [statuses, stats]);

	// Render skeleton for loading state
	if (isLoading) {
		return (
			<div className="space-y-4">
				{Array(4)
					.fill(0)
					.map((_, index) => (
						<div key={`skeleton-${index}`} className="space-y-2">
							<div className="flex justify-between">
								<Skeleton className="h-4 w-24" />
								<Skeleton className="h-4 w-12" />
							</div>
							<Skeleton className="h-2 w-full" />
						</div>
					))}
			</div>
		);
	}

	// If no data, show empty state
	if (totalContacts === 0) {
		return (
			<div className="text-center py-8 text-muted-foreground">
				<p>
					No contact data available. Add contacts with statuses to see
					statistics.
				</p>
			</div>
		);
	}

	// Calculate the highest count for visual comparison
	const highestCount = Math.max(...statusData.map((status) => status.count));

	return (
		<div className="space-y-6">
			{/* Total contacts summary */}
			<div className="bg-muted/50 rounded-lg p-4 text-center">
				<h3 className="text-lg font-medium">Total Contacts</h3>
				<p className="text-3xl font-bold mt-1">
					{totalContacts.toLocaleString()}
				</p>
			</div>

			{/* Status breakdown */}
			<div className="space-y-4">
				{statusData.map((status) => (
					<div
						key={status.id}
						className="bg-background border rounded-lg p-4 transition-all hover:shadow-md"
					>
						<div className="flex items-center justify-between mb-2">
							<div className="flex items-center gap-2">
								<div
									className="w-4 h-4 rounded-full"
									style={{ backgroundColor: status.color }}
								/>
								<h4 className="font-medium">{status.name}</h4>
							</div>
							<div className="flex items-center gap-2">
								<span className="text-sm font-medium bg-muted px-2 py-1 rounded-full">
									{status.percentage}%
								</span>
							</div>
						</div>

						<div className="flex items-center gap-4 mb-2">
							<span className="text-2xl font-bold">
								{status.count.toLocaleString()}
							</span>
							<div className="text-xs text-muted-foreground">contacts</div>

							{/* Visual indicator of proportion compared to highest */}
							<div className="ml-auto flex items-center gap-1">
								{status.count === highestCount ? (
									<span className="text-xs text-primary font-medium flex items-center">
										<ArrowUpIcon className="h-3 w-3 mr-1" />
										Highest
									</span>
								) : status.count < highestCount * 0.1 ? (
									<span className="text-xs text-muted-foreground flex items-center">
										<ArrowDownIcon className="h-3 w-3 mr-1" />
										Low
									</span>
								) : (
									<span className="text-xs text-muted-foreground flex items-center">
										<MinusIcon className="h-3 w-3 mr-1" />
										Medium
									</span>
								)}
							</div>
						</div>

						<Progress
							value={status.percentage}
							className="h-2"
							style={
								{
									"--progress-foreground": status.color,
								} as React.CSSProperties
							}
						/>
					</div>
				))}
			</div>
		</div>
	);
}
