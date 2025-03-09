"use client";

import { Separator } from "@/components/ui/separator";
import PageHeader from "@/components/pageheader";
import { Card, CardContent } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { TwilioCredentials } from "@/interfaces/twilio";
import A2PRegistrationForm from "../_components/a2pRegistration";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function A2PRegistrationPage() {
	const router = useRouter();

	const {
		data: twilioSettings,
		refetch,
		isLoading: isLoadingSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const handleRegistrationComplete = () => {
		refetch();
	};

	const handleBackToSettings = () => {
		router.push("/settings?tab=sms");
	};

	// Show loading state while fetching data
	if (isLoadingSettings) {
		return (
			<div className="flex-grow h-full overflow-y-auto w-full">
				<div className="w-full max-w-5xl flex flex-col gap-6">
					<PageHeader
						title="A2P 10DLC Registration"
						description="Register your phone number for A2P 10DLC messaging"
					/>
					<Separator />
					<div className="w-full space-y-4">
						<Skeleton className="h-32 w-full" />
					</div>
				</div>
			</div>
		);
	}

	const hasPhoneNumber = !!twilioSettings?.data?.phoneNumber;

	if (!hasPhoneNumber) {
		return (
			<div className="flex-grow h-full overflow-y-auto w-full">
				<div className="w-full max-w-5xl flex flex-col gap-6">
					<PageHeader
						title="A2P 10DLC Registration"
						description="Register your phone number for A2P 10DLC messaging"
					/>
					<Separator />
					<Card>
						<CardContent className="pt-6">
							<div className="text-center py-8">
								<p className="text-muted-foreground mb-4">
									You need to generate a phone number before you can register
									for A2P 10DLC.
								</p>
								<Button onClick={handleBackToSettings}>
									Go to SMS Settings
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		);
	}

	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full max-w-5xl flex flex-col gap-6">
				<div className="flex items-center justify-between">
					<PageHeader
						title="A2P 10DLC Registration"
						description="Register your phone number for A2P 10DLC messaging"
					/>
					<Button
						variant="outline"
						onClick={handleBackToSettings}
						className="flex items-center gap-2"
					>
						<ArrowLeft className="h-4 w-4" />
						Back to Settings
					</Button>
				</div>
				<Separator />
				<Card>
					<CardContent className="pt-6">
						<A2PRegistrationForm
							phoneNumber={twilioSettings?.data?.phoneNumber || ""}
							a2pRegistration={twilioSettings?.data?.a2pRegistration}
							onRegistrationComplete={handleRegistrationComplete}
						/>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
