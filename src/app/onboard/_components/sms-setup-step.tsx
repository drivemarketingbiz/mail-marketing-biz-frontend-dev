"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	CheckCircle,
	AlertCircle,
	Phone,
	ArrowRight,
	MessageSquare,
} from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { Response } from "@/interfaces/response";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";
import { SimpleOnboardingSteps } from "@/enums";

interface TwilioCredentials {
	phoneNumber: string;
	isActive: boolean;
}

interface SmsSetupStepProps {
	onStepChange?: (step: string) => void;
}

const SmsSetupStep: React.FC<SmsSetupStepProps> = ({ onStepChange }) => {
	const { toast } = useToast();
	const router = useRouter();

	const {
		data: twilioSettings,
		refetch: refetchTwilioSettings,
		isLoading: isLoadingTwilioSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const currentPhoneNumber = twilioSettings?.data?.phoneNumber;
	const hasPhoneNumber = !!currentPhoneNumber;

	const {
		data: a2pRegistration,
		refetch: refetchA2PRegistration,
		isLoading: isLoadingA2PRegistration,
	} = useApiQuery<Response<A2PRegistrationResponse>>(
		["a2p-registration"],
		"/settings/a2p-registration",
		{
			enabled: hasPhoneNumber,
		}
	);

	const currentA2PStatus = a2pRegistration?.data?.status || "in_progress";
	const isA2pApproved = currentA2PStatus === "approved";

	const { mutate: generatePhoneNumber, isPending: isGenerating } =
		useApiMutation<any, any>("/settings/twilio/generate-phone-number", "POST", {
			onSuccess: () => {
				setTimeout(() => {
					refetchTwilioSettings();
					refetchA2PRegistration();
				}, 1000);

				setTimeout(() => {
					toast({
						title: "Complete A2P Registration Required",
						description:
							"Your phone number is inactive until you complete A2P 10DLC registration and it's approved.",
						action: (
							<Button
								variant="outline"
								size="sm"
								onClick={navigateToA2PRegistration}
							>
								Register Now
							</Button>
						),
						duration: 10000,
					});
				}, 1500);
			},
			onError: (error) => {
				toast({
					variant: "destructive",
					title: "Error generating phone number",
					description:
						error.response?.data?.meta?.errors?.[0] || "An error occurred",
				});
			},
		});

	// Save SMS setup mutation
	const { mutate: saveSmsSetup, isPending: isSavingSmsSetup } = useApiMutation<
		Response<any>,
		any
	>("/onboarding/simple-sms-setup", "PUT", {
		onSuccess: () => {
			onStepChange?.(SimpleOnboardingSteps.DM_SETUP);
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error saving SMS setup",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
		},
	});

	const navigateToA2PRegistration = () => {
		router.push("/onboard/a2p-registration");
	};

	const handleGeneratePhoneNumber = () => {
		generatePhoneNumber({ params: {}, body: {} });
	};

	const handleContinue = () => {
		if (hasPhoneNumber) {
			saveSmsSetup({
				params: {},
				body: {
					phoneNumber: currentPhoneNumber,
					isPhoneNumberGenerated: true,
					isA2PRegistered: isA2pApproved,
					a2pRegistrationStatus: currentA2PStatus,
				},
			});
		}
	};

	const handleSkip = () => {
		onStepChange?.(SimpleOnboardingSteps.DM_SETUP);
	};

	const isLoadingSMSSetup =
		isLoadingTwilioSettings || (hasPhoneNumber && isLoadingA2PRegistration);

	return (
		<div className="max-w-2xl mx-auto space-y-8">
			<div className="text-center space-y-4">
				<div className="bg-primary/10 p-4 rounded-full inline-flex">
					<MessageSquare className="h-8 w-8 text-primary" />
				</div>
				<h1 className="text-3xl font-bold text-foreground">SMS & A2P Setup</h1>
				<p className="text-lg text-muted-foreground max-w-lg mx-auto">
					Set up SMS messaging with A2P 10DLC registration for reliable business
					text messaging (optional).
				</p>
			</div>

			<div className="space-y-6">
				{isLoadingSMSSetup ? (
					<div className="space-y-4">
						<div className="space-y-3">
							<Skeleton className="h-4 w-32" />
							<Skeleton className="h-12 w-full" />
							<Skeleton className="h-3 w-80" />
						</div>
					</div>
				) : (
					<>
						{hasPhoneNumber && (
							<div className="flex justify-end">
								<Badge variant={isA2pApproved ? "default" : "secondary"}>
									{isA2pApproved ? "Active" : "Inactive"}
								</Badge>
							</div>
						)}

						{!hasPhoneNumber ? (
							<Card className="border-2 border-dashed">
								<CardHeader className="pb-3">
									<div className="flex items-center gap-2">
										<div className="bg-primary/10 p-2 rounded-full">
											<Phone className="h-5 w-5 text-primary" />
										</div>
										<CardTitle>Set Up SMS Messaging</CardTitle>
									</div>
									<CardDescription className="pt-2">
										Generate a phone number to start sending SMS messages to
										your contacts
									</CardDescription>
								</CardHeader>
								<CardContent className="pb-2">
									<div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2 mb-4">
										<Phone className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
										<div>
											<p className="text-sm font-medium text-blue-800">
												Professional SMS Setup
											</p>
											<p className="text-sm text-blue-700">
												We'll generate a dedicated phone number for your
												business and handle A2P 10DLC registration for
												compliance.
											</p>
										</div>
									</div>
									<div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
										<p className="text-sm text-gray-600">
											<strong>Optional:</strong> You can skip this step and set
											up SMS later from your dashboard.
										</p>
									</div>
								</CardContent>
								<CardFooter className="flex justify-between pt-2">
									<Button variant="ghost" onClick={handleSkip} size="lg">
										Skip for Now
									</Button>
									<Button
										onClick={handleGeneratePhoneNumber}
										disabled={isGenerating}
										className="gap-2"
										size="lg"
									>
										{isGenerating ? "Generating..." : "Generate Phone Number"}
										<Phone className="h-4 w-4" />
									</Button>
								</CardFooter>
							</Card>
						) : (
							<>
								<div className="space-y-4 bg-background p-6 rounded-2xl border border-gray-300">
									<div className="space-y-3">
										<label className="text-sm font-medium text-foreground">
											Your Phone Number
										</label>
										<Input
											value={currentPhoneNumber || "Loading..."}
											disabled
											className="w-full h-12"
										/>
										<p className="text-xs text-muted-foreground">
											This is the phone number that will be used to send SMS
											messages.
										</p>
									</div>

									<div
										className={`p-4 rounded-lg border ${
											isA2pApproved
												? "bg-green-50 border-green-200"
												: "bg-amber-50 border-amber-200"
										}`}
									>
										<div className="flex items-start gap-2">
											{isA2pApproved ? (
												<CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
											) : (
												<AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
											)}
											<div className="space-y-1">
												<p
													className={`text-sm font-medium ${
														isA2pApproved ? "text-green-800" : "text-amber-800"
													}`}
												>
													A2P 10DLC Registration:{" "}
													{isA2pApproved ? "Approved" : "Pending"}
												</p>
												<p
													className={`text-sm ${
														isA2pApproved ? "text-green-700" : "text-amber-700"
													}`}
												>
													{isA2pApproved
														? "Your phone number is active and ready for business SMS messaging."
														: "A2P registration is required for business SMS. Complete the registration to activate your phone number."}
												</p>
												{!isA2pApproved && (
													<Button
														variant="outline"
														size="sm"
														onClick={navigateToA2PRegistration}
														className="mt-2"
													>
														Complete A2P Registration
													</Button>
												)}
											</div>
										</div>
									</div>
								</div>

								<div className="flex justify-between pt-4">
									<Button
										variant="ghost"
										onClick={handleSkip}
										disabled={isSavingSmsSetup}
										size="lg"
									>
										Skip for Now
									</Button>
									<Button
										onClick={handleContinue}
										disabled={isSavingSmsSetup}
										className="gap-2"
										size="lg"
									>
										{isSavingSmsSetup ? "Saving..." : "Continue"}
										<ArrowRight className="h-4 w-4" />
									</Button>
								</div>
							</>
						)}
					</>
				)}
			</div>
		</div>
	);
};

export default SmsSetupStep;
