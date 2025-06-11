"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { CheckCircle, Mail, Plus, ArrowRight } from "lucide-react";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { Response } from "@/interfaces/response";
import { Email } from "@/interfaces/email";
import ConnectEmailDialog from "@/app/(site)/connect-email/_components/connectEmailDialog";
import { SimpleOnboardingSteps } from "@/enums";

interface EmailSetupStepProps {
	onStepChange?: (step: string) => void;
}

const EmailSetupStep: React.FC<EmailSetupStepProps> = ({ onStepChange }) => {
	const { toast } = useToast();
	const [isConnectEmailDialogOpen, setIsConnectEmailDialogOpen] =
		useState(false);
	const [selectedEmailConnectionId, setSelectedEmailConnectionId] =
		useState<string>("");

	const {
		data: emailConnections,
		refetch: refetchEmailConnections,
		isLoading: isLoadingEmailConnections,
	} = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	const activeEmailConnections =
		emailConnections?.data?.filter((conn) => conn.isActive) || [];
	const hasEmailConnections = activeEmailConnections.length > 0;

	const selectedEmailConnection =
		activeEmailConnections.find(
			(conn) => conn.id === selectedEmailConnectionId
		) ||
		activeEmailConnections.find((conn) => conn.isDefault) ||
		activeEmailConnections[0];

	// Save email setup mutation
	const { mutate: saveEmailSetup, isPending: isSavingEmailSetup } =
		useApiMutation<Response<any>, any>(
			"/onboarding/simple-email-setup",
			"PUT",
			{
				onSuccess: () => {
					onStepChange?.(SimpleOnboardingSteps.SMS_SETUP);
				},
				onError: (error) => {
					toast({
						variant: "destructive",
						title: "Connection failed",
						description:
							error.response?.data?.meta?.errors?.[0] || "Please try again",
					});
				},
			}
		);

	const handleEmailConnectionSelect = (connectionId: string) => {
		setSelectedEmailConnectionId(connectionId);
	};

	const handleContinue = () => {
		if (hasEmailConnections && selectedEmailConnection) {
			saveEmailSetup({
				params: {},
				body: {
					selectedEmailConnectionId: selectedEmailConnection.id,
					emailAddress: selectedEmailConnection.senderEmail,
					isEmailConnected: true,
				},
			});
		}
	};

	const handleSkip = () => {
		onStepChange?.(SimpleOnboardingSteps.SMS_SETUP);
	};

	// Auto-select default connection if available
	React.useEffect(() => {
		if (
			hasEmailConnections &&
			!selectedEmailConnectionId &&
			selectedEmailConnection
		) {
			setSelectedEmailConnectionId(selectedEmailConnection.id);
		}
	}, [hasEmailConnections, selectedEmailConnectionId, selectedEmailConnection]);

	return (
		<div className="max-w-2xl mx-auto space-y-8">
			<div className="text-center space-y-4">
				<div className="bg-blue-50 p-4 rounded-full inline-flex">
					<Mail className="h-8 w-8 text-blue-600" />
				</div>
				<h1 className="text-3xl font-bold text-foreground">
					Connect Your Email
				</h1>
				<p className="text-lg text-muted-foreground max-w-md mx-auto">
					Choose an email account to send campaigns (optional)
				</p>
			</div>

			<div className="space-y-6">
				{isLoadingEmailConnections ? (
					<div className="space-y-4">
						<Skeleton className="h-4 w-32" />
						<Skeleton className="h-12 w-full" />
						<Skeleton className="h-3 w-80" />
					</div>
				) : !hasEmailConnections ? (
					<Card className="border-2 border-dashed border-gray-200">
						<CardHeader className="text-center pb-2">
							<CardTitle className="text-xl font-semibold">
								No Email Connected
							</CardTitle>
						</CardHeader>
						<CardContent className="text-center pb-4">
							<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left mb-4">
								<div className="flex items-start gap-3">
									<CheckCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
									<div>
										<p className="text-sm font-medium text-blue-800 mb-1">
											Quick & Secure Setup
										</p>
										<p className="text-sm text-blue-700">
											Connect via Google OAuth or any SMTP provider. Your
											credentials stay secure.
										</p>
									</div>
								</div>
							</div>
							<div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-left">
								<p className="text-sm text-gray-600">
									<strong>Optional:</strong> You can skip this step and set up
									email later from your dashboard.
								</p>
							</div>
						</CardContent>
						<CardFooter className="flex justify-between pt-2">
							<Button variant="ghost" onClick={handleSkip} size="lg">
								Skip for Now
							</Button>
							<Button
								onClick={() => setIsConnectEmailDialogOpen(true)}
								className="gap-2"
								size="lg"
							>
								<Plus className="h-4 w-4" />
								Connect Email
							</Button>
						</CardFooter>
					</Card>
				) : (
					<>
						<Card>
							<CardHeader>
								<div className="flex items-center justify-between">
									<CardTitle className="text-lg">
										Choose Email Account
									</CardTitle>
									<Badge variant="secondary" className="text-xs">
										{activeEmailConnections.length} Connected
									</Badge>
								</div>
							</CardHeader>
							<CardContent className="space-y-4">
								<Select
									value={selectedEmailConnectionId || ""}
									onValueChange={handleEmailConnectionSelect}
								>
									<SelectTrigger className="w-full h-12">
										<SelectValue placeholder="Select email account" />
									</SelectTrigger>
									<SelectContent>
										{activeEmailConnections.map((connection) => (
											<SelectItem key={connection.id} value={connection.id}>
												<div className="flex flex-col text-left">
													<span className="font-medium">{connection.name}</span>
													<span className="text-xs text-muted-foreground">
														{connection.senderEmail}
														{connection.isDefault && " • Default"}
													</span>
												</div>
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								{selectedEmailConnection && (
									<div className="bg-green-50 border border-green-200 rounded-lg p-3">
										<div className="flex items-center gap-2">
											<CheckCircle className="h-4 w-4 text-green-600" />
											<div className="text-sm">
												<span className="font-medium text-green-800">
													{selectedEmailConnection.senderEmail}
												</span>
												<span className="text-green-700">
													{" "}
													is ready to send
												</span>
											</div>
										</div>
									</div>
								)}

								<div className="text-center">
									<Button
										variant="outline"
										size="sm"
										onClick={() => setIsConnectEmailDialogOpen(true)}
										className="gap-2"
									>
										<Plus className="h-4 w-4" />
										Add Another
									</Button>
								</div>
							</CardContent>
						</Card>

						<div className="flex justify-between pt-4">
							<Button
								variant="ghost"
								onClick={handleSkip}
								disabled={isSavingEmailSetup}
								size="lg"
							>
								Skip for Now
							</Button>
							<Button
								onClick={handleContinue}
								disabled={!selectedEmailConnection || isSavingEmailSetup}
								className="gap-2"
								size="lg"
							>
								{isSavingEmailSetup ? "Connecting..." : "Continue"}
								<ArrowRight className="h-4 w-4" />
							</Button>
						</div>
					</>
				)}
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

export default EmailSetupStep;
