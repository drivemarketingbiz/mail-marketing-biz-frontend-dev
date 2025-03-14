"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/pageheader";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { EmailCampaignStatus } from "@/interfaces/email-campaign";
import StatCard from "./statCard";
import CampaignInfo from "./campaignInfo";
import EngagementOverview from "./engagementOverview";
import SequenceSteps from "./sequenceSteps";
import DeliveryStatistics from "./deliveryStatistics";
import DeleteDialog from "./deleteDialog";
import { StatsProvider } from "./statsProvider";

interface EmailCampaign {
	id: string;
	name: string;
	scheduledFor: string | null;
	smsOnly: boolean;
	status: EmailCampaignStatus;
}

const CampaignDetails = () => {
	const params = useParams();
	const campaignId = params.id as string;
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);

	const { data: campaign, isLoading } = useApiQuery<Response<EmailCampaign>>(
		["campaign-basic", campaignId],
		`/email-campaigns/${campaignId}/basic`
	);

	if (isLoading) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader title="Campaign Details" />
				<div className="w-full h-full flex items-center justify-center">
					<div className="flex items-center gap-2">
						<div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
						Loading campaign details...
					</div>
				</div>
			</div>
		);
	}

	if (!campaign?.data) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<PageHeader title="Campaign Details" />
				<div className="w-full h-full flex items-center justify-center">
					Campaign not found
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-6">
			<PageHeader
				backButton
				title={`Campaign: ${campaign.data.name}`}
				description={`Status: ${campaign.data.status?.replace(/_/g, " ")}${
					campaign.data.status === EmailCampaignStatus.SCHEDULED &&
					campaign.data.scheduledFor
						? ` - Scheduled for ${format(
								new Date(campaign.data.scheduledFor),
								"MMM d, yyyy 'at' h:mm a"
						  )}`
						: ""
				}`}
			>
				{campaign.data.smsOnly && (
					<Badge variant="secondary" className="mr-2">
						SMS Only
					</Badge>
				)}
				<Button
					variant="destructive"
					onClick={() => setShowDeleteDialog(true)}
					disabled={["in_progress", "scheduled"].includes(campaign.data.status)}
				>
					Delete Campaign
				</Button>
			</PageHeader>

			<StatsProvider campaignId={campaignId}>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
					<StatCard type="recipients" />
					<StatCard
						type="sent"
						isSmsOnly={campaign.data.smsOnly}
						status={campaign.data.status}
					/>
					<StatCard type="openRate" />
					<StatCard type="replyRate" />
				</div>
			</StatsProvider>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
				<div className="space-y-4">
					<CampaignInfo campaignId={campaignId} />
					<EngagementOverview campaignId={campaignId} />
					<SequenceSteps campaignId={campaignId} />
				</div>

				<DeliveryStatistics
					campaignId={campaignId}
					isSmsOnly={campaign.data.smsOnly}
				/>
			</div>

			<DeleteDialog
				campaignId={campaignId}
				open={showDeleteDialog}
				onOpenChange={setShowDeleteDialog}
			/>
		</div>
	);
};

export default CampaignDetails;
