"use client";

import { ReactNode } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { StatsContext } from "./statCard";

interface StatsProviderProps {
	campaignId: string;
	children: ReactNode;
}

interface StatResponse {
	value: number;
	additionalInfo?: {
		description?: string;
		uniqueOpens?: number;
		totalReplies?: number;
	};
}

interface AllStatsResponse {
	recipients: StatResponse;
	sent: StatResponse;
	openRate: StatResponse;
	replyRate: StatResponse;
}

export const StatsProvider = ({ campaignId, children }: StatsProviderProps) => {
	// Fetch all stats at once using the correct endpoint
	const { data, isLoading } = useApiQuery<Response<AllStatsResponse>>(
		["campaign-stats-all", campaignId],
		`/email-campaigns/${campaignId}/stats-cards`
	);

	return (
		<StatsContext.Provider
			value={{
				data: data?.data || null,
				isLoading,
			}}
		>
			{children}
		</StatsContext.Provider>
	);
};
