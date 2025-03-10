"use client";

import { useState, useEffect } from "react";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ContactStatus } from "@/interfaces/contact";
import PageHeader from "@/components/pageheader";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import StatusList from "./_components/statusList";
import StatusStats from "./_components/statusStats";
import StatusUsage from "./_components/statusUsage";
import StatusBulkActions from "./_components/statusBulkActions";
import {
	RefreshCw,
	BarChart3,
	PieChart,
	ListChecks,
	Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StatusManagement() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Fetch all statuses
	const {
		data: statusesResponse,
		isFetching: isLoadingStatuses,
		refetch: refetchStatuses,
	} = useApiQuery<Response<ContactStatus[]>>(
		["contact-statuses-management"],
		"/contacts/statuses"
	);

	// Fetch status usage statistics
	const {
		data: statusStatsResponse,
		isFetching: isLoadingStats,
		refetch: refetchStats,
	} = useApiQuery<Response<{ statusId: string; count: number }[]>>(
		["contact-status-stats"],
		"/contacts/status-stats"
	);

	// Handle refetch of all data
	const refreshAllData = () => {
		refetchStatuses();
		refetchStats();
		toast({
			title: "Data refreshed",
			description: "Status data has been refreshed successfully.",
		});
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-6">
			<div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center">
				<PageHeader
					title="Status Management"
					description="Manage contact statuses and view usage statistics"
					backButton
					className="mb-0"
				/>
				<Button
					variant="outline"
					size="sm"
					onClick={refreshAllData}
					disabled={isLoadingStatuses || isLoadingStats}
					className="flex items-center gap-2"
				>
					<RefreshCw
						className={`h-4 w-4 ${
							isLoadingStatuses || isLoadingStats ? "animate-spin" : ""
						}`}
					/>
					Refresh Data
				</Button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
				{/* Left column - Status Management */}
				<div className="lg:col-span-4 space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Settings className="h-5 w-5" />
								Status Management
							</CardTitle>
							<CardDescription>
								Create, edit, and manage contact statuses
							</CardDescription>
						</CardHeader>
						<CardContent>
							<StatusList
								statuses={statusesResponse?.data || []}
								isLoading={isLoadingStatuses}
								onRefresh={refetchStatuses}
							/>
						</CardContent>
					</Card>
				</div>

				{/* Right column - Statistics and Bulk Actions */}
				<div className="lg:col-span-8 space-y-6">
					<div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
						{/* Status Statistics */}
						<Card className="overflow-hidden">
							<CardHeader className="pb-2">
								<CardTitle className="flex items-center gap-2">
									<BarChart3 className="h-5 w-5" />
									Status Statistics
								</CardTitle>
								<CardDescription>
									View usage statistics for each status across your contacts
								</CardDescription>
							</CardHeader>
							<CardContent className="overflow-auto max-h-[500px] pb-6">
								<StatusStats
									statuses={statusesResponse?.data || []}
									stats={statusStatsResponse?.data || []}
									isLoading={isLoadingStatuses || isLoadingStats}
								/>
							</CardContent>
						</Card>

						{/* Status Distribution */}
						<Card className="overflow-hidden">
							<CardHeader className="pb-2">
								<CardTitle className="flex items-center gap-2">
									<PieChart className="h-5 w-5" />
									Status Distribution
								</CardTitle>
								<CardDescription>
									Visual breakdown of your contacts by status
								</CardDescription>
							</CardHeader>
							<CardContent className="overflow-auto max-h-[500px] pb-6">
								<StatusUsage
									statuses={statusesResponse?.data || []}
									stats={statusStatsResponse?.data || []}
									isLoading={isLoadingStatuses || isLoadingStats}
								/>
							</CardContent>
						</Card>
					</div>

					{/* Bulk Actions */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<ListChecks className="h-5 w-5" />
								Bulk Status Actions
							</CardTitle>
							<CardDescription>
								Apply status changes to multiple contacts at once
							</CardDescription>
						</CardHeader>
						<CardContent>
							<StatusBulkActions
								statuses={statusesResponse?.data || []}
								isLoading={isLoadingStatuses}
							/>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
