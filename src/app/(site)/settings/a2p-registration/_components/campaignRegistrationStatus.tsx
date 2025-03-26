"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CampaignRegistrationFormValues } from "./schema";

interface CampaignRegistrationStatusProps {
	status: string;
	error?: string;
	onCheckStatus: () => void;
	isCheckingStatus: boolean;
	onResubmit?: (data: CampaignRegistrationFormValues) => void;
	isResubmitting?: boolean;
	campaignRegistrationData?: CampaignRegistrationFormValues;
	onTryAgain?: () => void;
}

export function CampaignRegistrationStatus({
	status,
	error,
	onCheckStatus,
	isCheckingStatus,
	onResubmit,
	isResubmitting,
	campaignRegistrationData,
	onTryAgain,
}: CampaignRegistrationStatusProps) {
	// Helper function to display guidance based on specific error messages
	const getErrorGuidance = (error: string) => {
		if (error.includes("campaign use case") || error.includes("use case")) {
			return (
				<div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
					<p className="font-medium mb-1">How to fix this:</p>
					<ol className="list-decimal pl-4 space-y-1">
						<li>
							Select a different campaign use case that better matches your
							intended use
						</li>
						<li>
							Ensure the campaign description clearly aligns with the selected
							use case
						</li>
					</ol>
				</div>
			);
		} else if (
			error.includes("sample message") ||
			error.includes("message content")
		) {
			return (
				<div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
					<p className="font-medium mb-1">How to fix this:</p>
					<ol className="list-decimal pl-4 space-y-1">
						<li>
							Provide sample messages that clearly demonstrate your intended use
							case
						</li>
						<li>
							Ensure your sample messages don't contain prohibited content
							(gambling, loans, adult content, etc.)
						</li>
						<li>Use real examples of messages you plan to send</li>
					</ol>
				</div>
			);
		}

		return (
			<div className="mt-2 text-sm text-gray-700 bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
				<p className="font-medium mb-1">What to do next:</p>
				<ol className="list-decimal pl-4 space-y-1">
					<li>
						Click "Try Again" below to return to the campaign registration form
					</li>
					<li>
						Review and correct any information mentioned in the error message
					</li>
					<li>
						Make sure your campaign details comply with 10DLC messaging
						guidelines
					</li>
				</ol>
			</div>
		);
	};

	return (
		<Card className="p-6">
			<div className="text-center space-y-6">
				<h3 className="text-xl font-semibold">Campaign Status</h3>

				<div className="flex flex-col items-center justify-center space-y-4">
					<div className="flex items-center flex-col space-y-2">
						<div
							className={cn(
								"px-3 py-1 rounded-full text-sm font-medium capitalize",
								{
									"bg-yellow-100 text-yellow-800": status === "pending",
									"bg-green-100 text-green-800": status === "approved",
									"bg-red-100 text-red-800": status === "failed",
								}
							)}
						>
							{status}
						</div>
						{status === "failed" && error && (
							<>
								<div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md">
									<p className="text-red-600 text-sm font-medium">
										<span className="font-bold">
											Campaign Registration Feedback:
										</span>{" "}
										{error}
									</p>
								</div>
								{getErrorGuidance(error)}
							</>
						)}
						{status === "pending" && (
							<div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md">
								<p className="text-yellow-700 text-sm">
									Your campaign registration is being processed. This takes 1-3
									business days.
								</p>
							</div>
						)}
						{status === "approved" && (
							<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md">
								<p className="text-green-700 text-sm">
									Your campaign has been approved! You can now use your approved
									brand and campaign for messaging.
								</p>
							</div>
						)}
					</div>

					<div className="flex items-center space-x-4 mt-6">
						{status === "pending" && (
							<Button
								variant="outline"
								onClick={onCheckStatus}
								disabled={isCheckingStatus}
								className="min-w-[150px]"
							>
								{isCheckingStatus ? "Checking..." : "Check Status"}
							</Button>
						)}

						{status === "approved" && (
							<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md">
								<p className="text-green-700 text-sm">
									Congratulations! Your A2P registration is now complete. You
									can now use your approved brand and campaign for messaging.
									10DLC Phone numbers can be added to the Messaging Service.
								</p>
							</div>
						)}

						{status === "failed" && (
							<>
								{campaignRegistrationData &&
								typeof campaignRegistrationData === "object" &&
								campaignRegistrationData.campaignUseCase ? (
									<Button
										variant="default"
										onClick={() =>
											onResubmit && onResubmit(campaignRegistrationData)
										}
										className="min-w-[150px]"
										disabled={isResubmitting}
									>
										{isResubmitting ? "Submitting..." : "Resubmit"}
									</Button>
								) : (
									<Button
										variant="default"
										onClick={onTryAgain}
										className="min-w-[150px]"
									>
										Try Again
									</Button>
								)}
							</>
						)}
					</div>
				</div>
			</div>
		</Card>
	);
}
