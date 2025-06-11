"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import A2PRegistrationForm from "@/app/(site)/settings/a2p-registration/_components/a2pRegistrationForm";

export default function SimpleOnboardingA2PRegistrationPage() {
	const router = useRouter();

	const handleBackToOnboarding = () => {
		router.push("/onboard");
	};

	return (
		<div className="min-h-screen w-full pt-[500px] pb-14 px-10">
			<div className="space-y-3 mb-8 flex items-start gap-2 flex-col">
				<Button
					variant="outline"
					onClick={handleBackToOnboarding}
					className="text-sm"
				>
					<ArrowLeft className="w-4 h-4 mr-2" />
					Back to Quick Setup
				</Button>
				<h1 className="text-3xl font-semibold text-foreground leading-tight">
					Complete A2P 10DLC Registration
				</h1>
				<p className="text-muted-foreground text-sm max-w-2xl">
					A2P (Application-to-Person) registration with Twilio is required for
					business SMS messaging to ensure deliverability and compliance.
					Complete this registration to activate your phone number for SMS
					campaigns.
				</p>
			</div>

			<div className="max-w-7xl">
				<A2PRegistrationForm />
			</div>
		</div>
	);
}
