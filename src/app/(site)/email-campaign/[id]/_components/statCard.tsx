"use client";

import { Card } from "@/components/ui/card";
import { Mail, Users } from "lucide-react";
import { EmailCampaignStatus } from "@/interfaces/email-campaign";
import { createContext, useContext } from "react";

interface StatCardProps {
	campaignId?: string;
	type: "recipients" | "sent" | "openRate" | "replyRate";
	isSmsOnly?: boolean;
	status?: string;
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

// Create a context to share stats data between components
export const StatsContext = createContext<{
	data: AllStatsResponse | null;
	isLoading: boolean;
}>({
	data: null,
	isLoading: true,
});

// Hook to use the stats context
export const useStats = () => useContext(StatsContext);

const StatCard = ({ type, isSmsOnly, status }: StatCardProps) => {
	// Use the shared stats context instead of individual API calls
	const { data, isLoading } = useStats();

	const getTitle = () => {
		switch (type) {
			case "recipients":
				return "Total Recipients";
			case "sent":
				return isSmsOnly ? "Messages Sent" : "Emails Sent";
			case "openRate":
				return "Open Rate";
			case "replyRate":
				return "Reply Rate";
			default:
				return "";
		}
	};

	const getIcon = () => {
		switch (type) {
			case "recipients":
				return Users;
			default:
				return Mail;
		}
	};

	const getDescription = () => {
		if (isLoading || !data) return "";

		const statData = data[type];
		if (!statData) return "";

		switch (type) {
			case "recipients":
				return "Target audience size";
			case "sent":
				if (status === EmailCampaignStatus.ACTIVE) {
					return isSmsOnly
						? "Messages are being sent"
						: "Emails are being sent";
				}
				return isSmsOnly ? "Messages have been sent" : "Emails have been sent";
			case "openRate":
				return `${statData.additionalInfo?.uniqueOpens || 0} unique opens`;
			case "replyRate":
				return `${statData.additionalInfo?.totalReplies || 0} total replies`;
			default:
				return "";
		}
	};

	const getValue = () => {
		if (isLoading || !data) return 0;

		const statData = data[type];
		if (!statData) return 0;

		if (type === "openRate" || type === "replyRate") {
			return Number((statData.value * 100).toFixed(1));
		}

		return statData.value;
	};

	const Icon = getIcon();

	return (
		<Card className="p-6">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-sm font-medium text-muted-foreground">
						{getTitle()}
					</p>
					{isLoading ? (
						<div className="h-8 w-16 bg-muted animate-pulse rounded mt-2"></div>
					) : (
						<h3 className="text-2xl font-bold mt-2">{getValue()}</h3>
					)}
					{getDescription() && (
						<p className="text-sm text-muted-foreground mt-1">
							{getDescription()}
						</p>
					)}
				</div>
				<Icon className="h-5 w-5 text-muted-foreground" />
			</div>
		</Card>
	);
};

export default StatCard;
