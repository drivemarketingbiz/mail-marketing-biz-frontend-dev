"use client";

import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";

interface CampaignInfoProps {
	campaignId: string;
}

interface CampaignInfoData {
	senderName: string;
	fromEmails: string[];
	replyToEmail: string;
	domain: string;
	dailyLimit: number | null;
	dailyEmailsSent: number;
	smsOnly?: boolean;
}

const CampaignInfo = ({ campaignId }: CampaignInfoProps) => {
	const { data, isLoading } = useApiQuery<Response<CampaignInfoData>>(
		["campaign-info", campaignId],
		`/email-campaigns/${campaignId}/info`
	);

	if (isLoading) {
		return (
			<Card className="p-6">
				<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
				<div className="space-y-4 animate-pulse">
					<div className="h-4 bg-muted rounded w-3/4"></div>
					<Separator />
					<div className="h-4 bg-muted rounded w-1/2"></div>
					<Separator />
					<div className="h-4 bg-muted rounded w-2/3"></div>
				</div>
			</Card>
		);
	}

	if (!data?.data) {
		return (
			<Card className="p-6">
				<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
				<p className="text-muted-foreground">
					Could not load campaign information
				</p>
			</Card>
		);
	}

	const campaign = data.data;

	return (
		<Card className="p-6">
			<h3 className="text-lg font-semibold mb-4">Campaign Details</h3>
			<div className="space-y-4">
				<div className="grid grid-cols-2 gap-4">
					<div>
						<p className="text-sm text-muted-foreground">From Name</p>
						<p className="font-medium">{campaign.senderName}</p>
					</div>
					<div>
						<p className="text-sm text-muted-foreground">From Emails</p>
						<p className="font-medium">{campaign.fromEmails.join(", ")}</p>
					</div>
				</div>
				<Separator />
				<div>
					<p className="text-sm text-muted-foreground">Reply-to Email</p>
					<p className="font-medium">{campaign.replyToEmail}</p>
				</div>
				<Separator />
				<div>
					<p className="text-sm text-muted-foreground">Domain</p>
					<p className="font-medium">{campaign.domain}</p>
				</div>
				<Separator />
				<div className="grid grid-cols-2 gap-4">
					<div>
						<p className="text-sm text-muted-foreground">Daily Sending Limit</p>
						<p className="font-medium">
							{campaign.smsOnly
								? campaign.dailyLimit
									? `${campaign.dailyLimit} SMS`
									: "Unlimited"
								: campaign.dailyLimit
								? `${campaign.dailyLimit} emails`
								: "Unlimited"}
						</p>
					</div>
					<div>
						<p className="text-sm text-muted-foreground">
							{campaign.smsOnly ? "SMS Sent Today" : "Emails Sent Today"}
						</p>
						<p className="font-medium">
							{campaign.smsOnly
								? `${campaign.dailyEmailsSent} SMS`
								: `${campaign.dailyEmailsSent} emails`}
						</p>
					</div>
				</div>
				{campaign.smsOnly && (
					<>
						<Separator />
						<div>
							<p className="text-sm text-muted-foreground">Campaign Type</p>
							<div className="flex items-center gap-2 mt-1">
								<Badge variant="secondary">SMS Only</Badge>
								<p className="text-sm text-muted-foreground">
									Email sending is disabled for this campaign
								</p>
							</div>
						</div>
					</>
				)}
			</div>
		</Card>
	);
};

export default CampaignInfo;
