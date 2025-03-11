"use client";

import PageHeader from "@/components/pageheader";
import { CampaignForm } from "../_components/campaignForm";

export default function NewCampaignPage() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<PageHeader
				backButton
				title="Create New Campaign"
				description="Design your email sequence in just a few steps"
			/>

			<CampaignForm />
		</div>
	);
}
