import React, { useState } from "react";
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
	Phone,
	ArrowRight,
	CheckCircle2,
	Plus,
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
import { Email } from "@/interfaces/email";
import ConnectEmailDialog from "@/app/(site)/connect-email/_components/connectEmailDialog";
import { SMSEmailSetup } from "./technical-setup-types";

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
	const [isConnectEmailDialogOpen, setIsConnectEmailDialogOpen] =
		useState(false);

	const {
		data: twilioSettings,
		refetch: refetchTwilioSettings,
		isLoading: isLoadingTwilioSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const {
		data: emailConnections,
		refetch: refetchEmailConnections,
		isLoading: isLoadingEmailConnections,
	} = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	const currentPhoneNumber =
		twilioSettings?.data?.phoneNumber || formData.phoneNumber;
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

	const currentA2PStatus =
		a2pRegistration?.data?.status ||
		formData.a2pRegistrationStatus ||
		"in_progress";
	const isA2pApproved = currentA2PStatus === "approved";

	const activeEmailConnections =
		emailConnections?.data?.filter((conn) => conn.isActive) || [];
	const hasEmailConnections = activeEmailConnections.length > 0;

	const selectedEmailConnection =
		activeEmailConnections.find(
			(conn) => conn.id === formData.selectedEmailConnectionId
		) ||
		activeEmailConnections.find((conn) => conn.isDefault) ||
		activeEmailConnections[0];

	const { mutate: generatePhoneNumber, isPending: isGenerating } =
		useApiMutation<any, any>("/settings/twilio/generate-phone-number", "POST", {
			onSuccess: () => {
				toast({
					title: "Phone number generated",
					description: "Your phone number has been generated successfully.",
				});

				onSMSEmailChange("isPhoneNumberGenerated", true);
				onSMSEmailChange("isA2PRegistered", false);
				onSMSEmailChange("a2pRegistrationStatus", "in_progress");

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

	const navigateToA2PRegistration = () => {
		router.push("/onboarding/a2p-registration");
	};

	const handleGeneratePhoneNumber = () => {
		generatePhoneNumber({ params: {}, body: {} });
	};

	const handleEmailConnectionSelect = (connectionId: string) => {
		onSMSEmailChange("selectedEmailConnectionId", connectionId);
		const connection = activeEmailConnections.find(
			(conn) => conn.id === connectionId
		);
		if (connection) {
			onSMSEmailChange("emailAddress", connection.senderEmail);
			onSMSEmailChange("isEmailConnected", true);
			onSMSEmailChange("emailProvider", "connected");
		}
	};

	const isLoadingSMSSetup =
		isLoadingTwilioSettings || (hasPhoneNumber && isLoadingA2PRegistration);

	if (twilioSettings?.data?.phoneNumber && !formData.phoneNumber) {
		Promise.resolve().then(() => {
			onSMSEmailChange("phoneNumber", twilioSettings.data.phoneNumber);
			onSMSEmailChange("isPhoneNumberGenerated", true);
		});
	}

	if (
		a2pRegistration?.data &&
		formData.a2pRegistrationStatus !== currentA2PStatus
	) {
		Promise.resolve().then(() => {
			onSMSEmailChange("a2pRegistrationStatus", currentA2PStatus);
			onSMSEmailChange("isA2PRegistered", isA2pApproved);
		});
	}

	if (
		hasEmailConnections &&
		!formData.selectedEmailConnectionId &&
		selectedEmailConnection
	) {
		Promise.resolve().then(() => {
			onSMSEmailChange("selectedEmailConnectionId", selectedEmailConnection.id);
			onSMSEmailChange("emailAddress", selectedEmailConnection.senderEmail);
			onSMSEmailChange("isEmailConnected", true);
			onSMSEmailChange("emailProvider", "connected");
		});
	}

	return (
		<div className="space-y-8 w-full max-w-2xl mx-auto">
			<div className="space-y-6">
				<div className="space-y-4 bg-background p-4 rounded-2xl border border-gray-300">
					{isLoadingSMSSetup ? (
						<div className="space-y-4">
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

			<div className="space-y-6">
				<div className="space-y-4 bg-background p-4 rounded-2xl border border-gray-300">
					{isLoadingEmailConnections ? (
						<div className="space-y-4">
							<div className="space-y-3">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-12 w-full" />
								<Skeleton className="h-3 w-80" />
							</div>
						</div>
					) : (
						<>
							<div className="flex items-center justify-between">
								<div className="space-y-1">
									<label className="text-sm font-medium text-foreground">
										Email Setup
									</label>
									<p className="text-xs text-muted-foreground">
										Connect an email server to send automated emails
									</p>
								</div>
								{hasEmailConnections && (
									<Badge variant="default" className="text-xs">
										{activeEmailConnections.length} Connected
									</Badge>
								)}
							</div>

							{!hasEmailConnections ? (
								<Card className="border-2 border-dashed">
									<CardHeader className="pb-3">
										<div className="flex items-center gap-2">
											<div className="bg-primary/10 p-2 rounded-full">
												<CheckCircle2 className="h-5 w-5 text-primary" />
											</div>
											<CardTitle className="text-lg">
												Connect Email Server
											</CardTitle>
										</div>
										<CardDescription className="pt-2">
											Connect your email account to send automated emails and
											email campaigns
										</CardDescription>
									</CardHeader>
									<CardContent className="pb-2">
										<div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
											<CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
											<div>
												<p className="text-sm font-medium text-blue-800">
													Multiple connection options available
												</p>
												<p className="text-sm text-blue-700">
													Connect via Google OAuth for quick setup, or use
													custom SMTP/IMAP settings for any email provider.
												</p>
											</div>
										</div>
									</CardContent>
									<CardFooter className="flex justify-end pt-2">
										<Button
											onClick={() => setIsConnectEmailDialogOpen(true)}
											className="gap-2"
											size="lg"
										>
											<Plus className="h-4 w-4" />
											Connect Email Server
										</Button>
									</CardFooter>
								</Card>
							) : (
								<>
									<div className="space-y-3">
										<label className="text-sm font-medium text-foreground">
											Select Email Account
										</label>
										<Select
											value={formData.selectedEmailConnectionId || ""}
											onValueChange={handleEmailConnectionSelect}
										>
											<SelectTrigger className="w-full h-12">
												<SelectValue placeholder="Choose an email connection" />
											</SelectTrigger>
											<SelectContent>
												{activeEmailConnections.map((connection) => (
													<SelectItem key={connection.id} value={connection.id}>
														<div className="flex flex-col text-left">
															<span className="font-medium">
																{connection.name}
															</span>
															<span className="text-xs text-muted-foreground">
																{connection.senderEmail}
																{connection.isDefault && " (Default)"}
															</span>
														</div>
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										<p className="text-xs text-muted-foreground">
											This email account will be used to send automated emails.
										</p>
									</div>

									{selectedEmailConnection && (
										<div className="bg-green-50 border border-green-200 rounded-lg p-4">
											<div className="flex items-start gap-2">
												<CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
												<div className="space-y-1">
													<p className="text-sm font-medium text-green-800">
														Connected: {selectedEmailConnection.name}
													</p>
													<p className="text-sm text-green-700">
														Emails will be sent from:{" "}
														{selectedEmailConnection.senderEmail}
													</p>
													{selectedEmailConnection.isDefault && (
														<Badge variant="secondary" className="text-xs">
															Default Connection
														</Badge>
													)}
												</div>
											</div>
										</div>
									)}

									<div className="flex justify-end">
										<Button
											variant="outline"
											size="sm"
											onClick={() => setIsConnectEmailDialogOpen(true)}
											className="gap-2"
										>
											<Plus className="h-4 w-4" />
											Add Another Email
										</Button>
									</div>
								</>
							)}
						</>
					)}
				</div>
			</div>

			<ConnectEmailDialog
				isOpen={isConnectEmailDialogOpen}
				onClose={() => {
					setIsConnectEmailDialogOpen(false);
					refetchEmailConnections();
				}}
			/>
		</div>
	);
};

export default SMSEmailFormStep;
