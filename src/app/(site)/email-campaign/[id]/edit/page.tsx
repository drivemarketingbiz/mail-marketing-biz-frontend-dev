"use client";

import PageHeader from "@/components/pageheader";
import { CampaignForm } from "../../_components/campaignForm";
import { useApiQuery } from "@/hooks/useApi";
import { useParams } from "next/navigation";
import { Response } from "@/interfaces/response";
import { EmailCampaign } from "@/interfaces/email-campaign";
import { ClipLoader } from "react-spinners";

export default function EditCampaignPage() {
	const params = useParams();
	const campaignId = params.id as string;

	const { data: campaignData, isFetching } = useApiQuery<
		Response<EmailCampaign>
	>(["campaign", campaignId], `/email-campaigns/${campaignId}`);

	if (isFetching) {
		return (
			<div className="w-full h-full flex items-center justify-center">
				<ClipLoader size={40} color="#0284c7" />
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<PageHeader
				backButton
				title="Edit Campaign"
				description="Update your email campaign settings"
			/>

			<CampaignForm initialData={campaignData?.data} isEdit={true} />
		</div>
	);
}
