import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	CheckCircle,
	AlertCircle,
	ExternalLink,
	Phone,
	ArrowRight,
	CheckCircle2,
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
import { SMSEmailSetup, emailProviders } from "./technical-setup-types";

interface TwilioCredentials {
	phoneNumber: string;
	isActive: boolean;
}

interface SMSEmailFormStepProps {
	formData: SMSEmailSetup;
	onSMSEmailChange: (
		field: keyof SMSEmailSetup,
		value: string | boolean
	) => void;
}

const SMSEmailFormStep: React.FC<SMSEmailFormStepProps> = ({
	formData,
	onSMSEmailChange,
}) => {
	const { toast } = useToast();
	const router = useRouter();

	// Fetch Twilio settings to get phone number
	const {
		data: twilioSettings,
		refetch: refetchTwilioSettings,
		isLoading: isLoadingTwilioSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	// Derive phone number from API or form data
	const currentPhoneNumber =
		twilioSettings?.data?.phoneNumber || formData.phoneNumber;
	const hasPhoneNumber = !!currentPhoneNumber;

	// Fetch A2P registration status if phone number exists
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

	// Derive A2P status from API or form data
	const currentA2PStatus =
		a2pRegistration?.data?.status ||
		formData.a2pRegistrationStatus ||
		"in_progress";
	const isA2pApproved = currentA2PStatus === "approved";
	const isA2PRegistered = a2pRegistration?.data
		? currentA2PStatus === "approved"
		: formData.isA2PRegistered;

	// Generate phone number mutation
	const { mutate: generatePhoneNumber, isPending: isGenerating } =
		useApiMutation<any, any>("/settings/twilio/generate-phone-number", "POST", {
			onSuccess: () => {
				toast({
					title: "Phone number generated",
					description: "Your phone number has been generated successfully.",
				});

				// Update form data immediately
				onSMSEmailChange("isPhoneNumberGenerated", true);
				onSMSEmailChange("isA2PRegistered", false);
				onSMSEmailChange("a2pRegistrationStatus", "in_progress");

				// Refetch data
				setTimeout(() => {
					refetchTwilioSettings();
					refetchA2PRegistration();
				}, 1000);

				// Show A2P registration toast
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

	const navigateToA2PRegistration = () => {
		router.push("/onboarding/a2p-registration");
	};

	const selectedEmailProvider = emailProviders.find(
		(p) => p.id === formData.emailProvider
	);

	const handleConnectEmail = () => {
		if (selectedEmailProvider && selectedEmailProvider.connectUrl) {
			// In a real app, this would open OAuth flow
			console.log(`Connecting to ${selectedEmailProvider.name}...`);
			// Simulate connection success
			setTimeout(() => {
				onSMSEmailChange("isEmailConnected", true);
				if (formData.emailProvider === "gmail") {
					onSMSEmailChange("emailAddress", "user@gmail.com");
				} else if (formData.emailProvider === "outlook") {
					onSMSEmailChange("emailAddress", "user@outlook.com");
				} else if (formData.emailProvider === "yahoo") {
					onSMSEmailChange("emailAddress", "user@yahoo.com");
				}
			}, 1000);
		}
	};

	const handleGeneratePhoneNumber = () => {
		generatePhoneNumber({ params: {}, body: {} });
	};

	// Show loading if either Twilio settings or A2P registration is loading
	const isLoadingSMSSetup =
		isLoadingTwilioSettings || (hasPhoneNumber && isLoadingA2PRegistration);

	// Update form data when phone number is available from API (non-blocking)
	if (twilioSettings?.data?.phoneNumber && !formData.phoneNumber) {
		// Update asynchronously to avoid render cycle issues
		Promise.resolve().then(() => {
			onSMSEmailChange("phoneNumber", twilioSettings.data.phoneNumber);
			onSMSEmailChange("isPhoneNumberGenerated", true);
		});
	}

	// Update form data when A2P status changes from API (non-blocking)
	if (
		a2pRegistration?.data &&
		formData.a2pRegistrationStatus !== currentA2PStatus
	) {
		Promise.resolve().then(() => {
			onSMSEmailChange("a2pRegistrationStatus", currentA2PStatus);
			onSMSEmailChange("isA2PRegistered", isA2pApproved);
		});
	}

	return (
		<div className="space-y-8 w-full max-w-2xl mx-auto">
			{/* SMS Setup Section */}
			<div className="space-y-6">
				<div className="space-y-4 bg-background p-4 rounded-2xl border border-gray-300">
					{isLoadingSMSSetup ? (
						<div className="space-y-4">
							{/* Loading skeleton */}
							<div className="flex justify-end">
								<Skeleton className="h-6 w-16" />
							</div>
							<div className="space-y-3">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-12 w-full" />
								<Skeleton className="h-3 w-80" />
							</div>
							<div className="p-4 rounded-lg border space-y-3">
								<div className="flex items-start gap-2">
									<Skeleton className="h-5 w-5 rounded-full" />
									<div className="space-y-2 flex-1">
										<Skeleton className="h-4 w-48" />
										<Skeleton className="h-3 w-72" />
										<Skeleton className="h-8 w-36" />
									</div>
								</div>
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
										<div className="space-y-4">
											<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
												<div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
													<CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
													<div>
														<h4 className="font-medium text-sm">
															Automated SMS Responses
														</h4>
														<p className="text-sm text-muted-foreground">
															Send automatic responses to form submissions
														</p>
													</div>
												</div>
												<div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
													<CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
													<div>
														<h4 className="font-medium text-sm">
															Two-Way Conversations
														</h4>
														<p className="text-sm text-muted-foreground">
															Engage with leads through text messaging
														</p>
													</div>
												</div>
												<div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
													<CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
													<div>
														<h4 className="font-medium text-sm">
															SMS Follow-up Sequences
														</h4>
														<p className="text-sm text-muted-foreground">
															Create automated follow-up sequences
														</p>
													</div>
												</div>
												<div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
													<CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
													<div>
														<h4 className="font-medium text-sm">
															US-Based Number
														</h4>
														<p className="text-sm text-muted-foreground">
															Get a dedicated US phone number for your business
														</p>
													</div>
												</div>
											</div>

											<div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
												<AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
												<div>
													<p className="text-sm font-medium text-amber-800">
														What happens when you generate a number?
													</p>
													<p className="text-sm text-amber-700">
														We'll create a Twilio subaccount and purchase a
														phone number for you. The number will be inactive
														until you complete A2P 10DLC registration. This
														ensures compliance with telecom regulations.
													</p>
												</div>
											</div>
										</div>
									</CardContent>
									<CardFooter className="flex justify-end pt-2 gap-2">
										<Button
											onClick={handleGeneratePhoneNumber}
											loading={isGenerating}
											className="gap-2"
											size="lg"
										>
											Generate Phone Number
											<ArrowRight className="h-4 w-4" />
										</Button>
									</CardFooter>
								</Card>
							) : (
								<>
									{/* Phone Number Display */}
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

									{/* A2P Registration Status */}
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
											<div className="space-y-2">
												<p
													className={`text-sm font-medium ${
														isA2pApproved ? "text-green-800" : "text-amber-800"
													}`}
												>
													A2P 10DLC Registration Status:{" "}
													<span className="font-bold capitalize">
														{currentA2PStatus}
													</span>
												</p>
												<p className="text-sm text-muted-foreground">
													{isA2pApproved
														? "Your A2P registration is approved. Your phone number is active and ready to use."
														: "Your phone number is inactive until your A2P 10DLC registration is approved."}
												</p>
												{!isA2pApproved && (
													<Button
														variant="outline"
														size="sm"
														onClick={navigateToA2PRegistration}
														className="mt-2"
														type="button"
													>
														Complete Registration
													</Button>
												)}
											</div>
										</div>
									</div>
								</>
							)}
						</>
					)}
				</div>
			</div>

			{/* Email Setup Section */}
			<div className="space-y-6">
				{/* Email Provider Selection */}
				<div className="space-y-3">
					<label className="text-sm font-medium text-foreground">
						Choose Email Provider
					</label>
					<Select
						value={formData.emailProvider}
						onValueChange={(value) => onSMSEmailChange("emailProvider", value)}
					>
						<SelectTrigger className="w-full h-12">
							<SelectValue placeholder="Select your email provider" />
						</SelectTrigger>
						<SelectContent>
							{emailProviders.map((provider) => (
								<SelectItem key={provider.id} value={provider.id}>
									<div className="flex flex-col text-left">
										<span className="font-medium">{provider.name}</span>
										<span className="text-xs text-muted-foreground">
											{provider.description}
										</span>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				{/* Email Connection */}
				{formData.emailProvider && (
					<div className="space-y-4">
						{formData.emailProvider === "other" ? (
							<div className="space-y-3">
								<label className="text-sm font-medium text-foreground">
									Email Address
								</label>
								<Input
									value={formData.emailAddress}
									onChange={(e) =>
										onSMSEmailChange("emailAddress", e.target.value)
									}
									placeholder="your-email@domain.com"
									className="w-full h-12"
								/>
							</div>
						) : (
							<div className="bg-muted/30 border border-primary/20 rounded-xl p-4">
								<div className="flex items-center justify-between">
									<div className="flex items-start gap-3">
										{formData.isEmailConnected ? (
											<CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
										) : (
											<AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
										)}
										<div>
											<h4 className="text-sm font-semibold text-foreground mb-1">
												{formData.isEmailConnected
													? `Connected to ${selectedEmailProvider?.name}`
													: `Connect ${selectedEmailProvider?.name}`}
											</h4>
											{formData.isEmailConnected ? (
												<p className="text-xs text-muted-foreground">
													Email: {formData.emailAddress}
												</p>
											) : (
												<p className="text-xs text-muted-foreground">
													Authorize access to send emails from your{" "}
													{selectedEmailProvider?.name} account
												</p>
											)}
										</div>
									</div>
									{!formData.isEmailConnected && (
										<Button
											onClick={handleConnectEmail}
											size="sm"
											className="text-xs"
										>
											<ExternalLink className="w-3 h-3 mr-1" />
											Connect
										</Button>
									)}
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{/* Status Summary */}
			<div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
				<h3 className="text-sm font-medium text-foreground mb-3">
					Setup Status
				</h3>
				<div className="space-y-2">
					<div className="flex items-center gap-2 text-sm">
						{hasPhoneNumber && isA2PRegistered ? (
							<CheckCircle className="w-4 h-4 text-green-500" />
						) : (
							<AlertCircle className="w-4 h-4 text-amber-500" />
						)}
						<span className="text-muted-foreground">SMS Setup:</span>
						<span className="font-medium">
							{hasPhoneNumber && isA2PRegistered ? "Complete" : "Incomplete"}
						</span>
					</div>
					<div className="flex items-center gap-2 text-sm">
						{formData.emailProvider &&
						((formData.emailProvider === "other" && formData.emailAddress) ||
							formData.isEmailConnected) ? (
							<CheckCircle className="w-4 h-4 text-green-500" />
						) : (
							<AlertCircle className="w-4 h-4 text-amber-500" />
						)}
						<span className="text-muted-foreground">Email Setup:</span>
						<span className="font-medium">
							{formData.emailProvider &&
							((formData.emailProvider === "other" && formData.emailAddress) ||
								formData.isEmailConnected)
								? "Complete"
								: "Incomplete"}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SMSEmailFormStep;
