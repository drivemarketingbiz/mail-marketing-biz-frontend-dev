"use client";

import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { A2PRegistration } from "@/interfaces/twilio";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
	CheckCircle,
	Info,
	RefreshCw,
	MessageSquare,
	ArrowRight,
} from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import CampaignRegistrationForm from "./campaignRegistrationForm";

interface RegistrationStatusProps {
	a2pRegistration: A2PRegistration;
	statusDetails: any;
	setStatusDetails: Dispatch<SetStateAction<any>>;
	onRegistrationComplete: () => void;
}

export default function RegistrationStatus({
	a2pRegistration,
	statusDetails,
	setStatusDetails,
	onRegistrationComplete,
}: RegistrationStatusProps) {
	const { toast } = useToast();
	const [showCampaignForm, setShowCampaignForm] = useState(false);

	// API mutation for checking the status
	const { mutate: checkRegistrationStatus, isPending: isStatusPending } =
		useApiMutation<any, any>(
			"/settings/twilio/a2p-registration/status",
			"GET",
			{
				onSuccess: (data) => {
					toast({
						title: "Status Retrieved",
						description:
							"A2P 10DLC registration status has been retrieved successfully.",
					});
					setStatusDetails(data.data);
					onRegistrationComplete();
				},
				onError: (error) => {
					toast({
						variant: "destructive",
						title: "Error checking status",
						description:
							error.response?.data?.meta?.errors?.[0] || "An error occurred",
					});
				},
			}
		);

	// Handle checking the status
	const handleCheckStatus = () => {
		checkRegistrationStatus({ params: {}, body: {} });
	};

	// Check if brand is approved but campaign is not yet submitted
	const isBrandApproved = a2pRegistration.status === "approved";
	const hasCampaign = !!a2pRegistration.campaignDescription;
	const readyForCampaign = isBrandApproved && !hasCampaign;

	// Handle campaign registration completion
	const handleCampaignComplete = () => {
		setShowCampaignForm(false);
		onRegistrationComplete();
	};

	// If showing campaign form, render it
	if (showCampaignForm) {
		return (
			<CampaignRegistrationForm
				a2pRegistration={a2pRegistration}
				onCampaignComplete={handleCampaignComplete}
				onCancel={() => setShowCampaignForm(false)}
			/>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Badge
						variant={
							a2pRegistration.status === "approved" ? "default" : "secondary"
						}
					>
						{a2pRegistration.status
							? a2pRegistration.status.charAt(0).toUpperCase() +
							  a2pRegistration.status.slice(1)
							: "Pending"}
					</Badge>
					<h3 className="text-lg font-medium">Registration Status</h3>
				</div>
				<Button
					variant="outline"
					size="sm"
					onClick={handleCheckStatus}
					className="gap-2"
				>
					<RefreshCw className="h-4 w-4" />
					Check Status
				</Button>
			</div>

			{/* Campaign Registration CTA */}
			{readyForCampaign && (
				<Alert className="bg-primary/10 border-primary/20">
					<div className="flex items-center gap-2">
						<MessageSquare className="h-5 w-5 text-primary" />
						<AlertTitle>Campaign Registration Required</AlertTitle>
					</div>
					<AlertDescription className="mt-2 mb-4">
						Your brand registration has been approved! Now you need to register
						your campaign details to start sending messages.
					</AlertDescription>
					<Button onClick={() => setShowCampaignForm(true)} className="gap-2">
						Register Campaign
						<ArrowRight className="h-4 w-4" />
					</Button>
				</Alert>
			)}

			{statusDetails && (
				<Card className="bg-muted/50">
					<CardHeader className="pb-2">
						<CardTitle className="text-base">Registration Details</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{Object.entries(statusDetails).map(([key, value]) => (
								<div key={key} className="space-y-1">
									<div className="font-medium text-sm">
										{key.charAt(0).toUpperCase() + key.slice(1)}:
									</div>
									{value === null ? (
										<div className="text-muted-foreground">Not available</div>
									) : typeof value === "object" ? (
										<div className="pl-4 border-l-2 border-muted-foreground/20 space-y-2">
											{Object.entries(value).map(([subKey, subValue]) => (
												<div
													key={`${key}-${subKey}`}
													className="grid grid-cols-2 gap-2"
												>
													<span className="text-sm font-medium">
														{subKey.charAt(0).toUpperCase() + subKey.slice(1)}:
													</span>
													<span className="text-sm break-all">
														{subValue === null
															? "Not available"
															: typeof subValue === "object"
															? JSON.stringify(subValue, null, 2)
															: String(subValue)}
													</span>
												</div>
											))}
										</div>
									) : (
										<div>{String(value)}</div>
									)}
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			<Alert
				className={
					a2pRegistration.status === "approved"
						? "bg-green-50 border-green-200"
						: ""
				}
			>
				<div className="flex items-center gap-2">
					{a2pRegistration.status === "approved" ? (
						<CheckCircle className="h-5 w-5 text-green-500" />
					) : (
						<Info className="h-5 w-5" />
					)}
					<AlertTitle>
						{a2pRegistration.status === "approved"
							? "Registration Approved"
							: a2pRegistration.status === "pending"
							? "Registration Pending"
							: "Registration Status"}
					</AlertTitle>
				</div>
				<AlertDescription className="mt-2">
					{a2pRegistration.status === "approved" ? (
						<p>
							Your A2P 10DLC registration has been approved.
							{!hasCampaign &&
								" You can now register your campaign details to start sending messages."}
							{hasCampaign &&
								" Your campaign has been registered and you can now send SMS messages with improved deliverability."}
						</p>
					) : a2pRegistration.status === "pending" ? (
						<p>
							Your registration is being processed. This typically takes 1-3
							business days. You can check back later for updates.
						</p>
					) : a2pRegistration.status === "rejected" ? (
						<p>
							Your registration was rejected. Please review the details and try
							again with corrected information.
						</p>
					) : (
						<p>
							Your registration status is {a2pRegistration.status || "unknown"}.
							Please check back later for updates.
						</p>
					)}
				</AlertDescription>
			</Alert>

			<div className="bg-card rounded-lg p-5 border shadow-sm">
				<h4 className="font-medium">Registration Summary</h4>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div className="space-y-2">
						<div className="flex justify-between">
							<span className="text-sm font-medium">Business Type:</span>
							<span className="text-sm">{a2pRegistration.businessType}</span>
						</div>
						<div className="flex justify-between">
							<span className="text-sm font-medium">EIN Provided:</span>
							<span className="text-sm">
								{a2pRegistration.hasEIN ? "Yes" : "No"}
							</span>
						</div>
						<div className="flex justify-between">
							<span className="text-sm font-medium">Secondary Profile:</span>
							<span className="text-sm">
								{a2pRegistration.hasSecondaryProfile ? "Yes" : "No"}
							</span>
						</div>
					</div>
					<div className="space-y-2">
						<div className="flex justify-between">
							<span className="text-sm font-medium">Company Type:</span>
							<span className="text-sm">{a2pRegistration.companyType}</span>
						</div>
						{hasCampaign && (
							<>
								<div className="flex justify-between">
									<span className="text-sm font-medium">Brand Type:</span>
									<span className="text-sm">{a2pRegistration.brandType}</span>
								</div>
								<div className="flex justify-between">
									<span className="text-sm font-medium">
										Campaign Use Case:
									</span>
									<span className="text-sm">
										{a2pRegistration.campaignUseCase}
									</span>
								</div>
								<div className="flex justify-between">
									<span className="text-sm font-medium">
										Messaging Service:
									</span>
									<span className="text-sm">
										{a2pRegistration.messagingService}
									</span>
								</div>
								<div className="flex justify-between">
									<span className="text-sm font-medium">Includes Links:</span>
									<span className="text-sm">
										{a2pRegistration.messageContents?.includesLinks
											? "Yes"
											: "No"}
									</span>
								</div>
								<div className="flex justify-between">
									<span className="text-sm font-medium">
										Includes Phone Numbers:
									</span>
									<span className="text-sm">
										{a2pRegistration.messageContents?.includesPhoneNumbers
											? "Yes"
											: "No"}
									</span>
								</div>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
