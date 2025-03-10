"use client";

import { useMemo } from "react";
import { ContactStatus } from "@/interfaces/contact";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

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

	return (
		<div className="space-y-4">
			{statusData.map((status) => (
				<div key={status.id} className="space-y-1.5">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<div
								className="w-3 h-3 rounded-full"
								style={{ backgroundColor: status.color }}
							/>
							<h4 className="text-sm font-medium">{status.name}</h4>
						</div>
						<div className="flex items-center gap-2">
							<span className="text-xs text-muted-foreground">
								{status.count} contacts
							</span>
							<span className="text-xs font-medium bg-muted px-1.5 py-0.5 rounded-full">
								{status.percentage}%
							</span>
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
	);
}
