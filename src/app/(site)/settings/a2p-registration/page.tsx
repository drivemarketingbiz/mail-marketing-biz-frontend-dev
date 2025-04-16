"use client";

import { Metadata } from "next";
import A2PRegistrationForm from "./_components/a2pRegistrationForm";
import PageHeader from "@/components/pageheader";
import { SettingsActionGuard } from "@/components/settingsActionGuard";

export const metadata: Metadata = {
	title: "A2P 10DLC Registration",
	description: "Register your business for US A2P 10DLC messaging",
};

export default function A2PRegistrationPage() {
	return (
		<div className="space-y-6">
			<PageHeader
				title="A2P 10DLC Registration"
				description="Register your business for US A2P 10DLC messaging"
				backButton
			/>
			<SettingsActionGuard showAlertMessage>
				<A2PRegistrationForm />
			</SettingsActionGuard>
		</div>
	);
}
