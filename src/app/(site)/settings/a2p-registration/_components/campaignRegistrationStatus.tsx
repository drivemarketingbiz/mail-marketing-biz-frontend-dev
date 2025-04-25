"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CampaignRegistrationFormValues } from "./schema";
import { CampaignRegistrationModal } from "./campaignRegistrationModal";

interface CampaignRegistrationStatusProps {
	status: string;
	error?: string;
	onCheckStatus: () => void;
	isCheckingStatus: boolean;
	onResubmit?: (data: CampaignRegistrationFormValues) => void;
	isResubmitting?: boolean;
	campaignRegistrationData?: CampaignRegistrationFormValues;
	onTryAgain?: () => void;
	brandName?: string;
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
	brandName,
}: CampaignRegistrationStatusProps) {
	const [isModalOpen, setIsModalOpen] = useState(false);

	const handleFixCampaign = () => {
		setIsModalOpen(true);
	};

	const handleModalClose = () => {
		setIsModalOpen(false);
	};

	const handleResubmit = (data: CampaignRegistrationFormValues) => {
		if (onResubmit) {
			onResubmit(data);
		}
		setIsModalOpen(false);
	};

	return (
		<>
			<Card className="p-6">
				<div className="text-center space-y-6">
					<h3 className="text-xl font-semibold">Campaign Status</h3>

					<div
						className={cn(
							"px-3 py-1 rounded-full text-sm font-medium capitalize mx-auto w-fit",
							{
								"bg-yellow-100 text-yellow-800": status === "pending",
								"bg-green-100 text-green-800": status === "approved",
								"bg-red-100 text-red-800": status === "failed",
							}
						)}
					>
						{status}
					</div>

					{status === "failed" && (
						<>
							<div className="bg-red-50 border border-red-200 rounded-md p-4 max-w-md mx-auto">
								<p className="text-red-600 text-sm font-medium">
									<span className="font-bold">
										Campaign Registration Feedback:
									</span>{" "}
									{error &&
										(error.includes("\n") ? (
											<div className="mt-2 text-left">
												{error.split("\n").map((line, index) => (
													<div key={index} className={index > 0 ? "mt-2" : ""}>
														{line}
													</div>
												))}
											</div>
										) : (
											error
										))}
								</p>
							</div>

							<div className="bg-blue-50 border border-blue-200 rounded-md p-4 max-w-md mx-auto">
								<h4 className="font-medium text-gray-900 mb-2 text-center">
									What to do next:
								</h4>
								<ol className="list-decimal pl-7 text-sm text-gray-700 space-y-1 text-left">
									<li>
										Click "Fix Campaign" below to review and correct your
										campaign registration
									</li>
									<li>
										Review and correct any information mentioned in the error
										message
									</li>
									<li>
										Make sure your campaign details comply with 10DLC messaging
										guidelines
									</li>
									<li>
										If you need more help, visit{" "}
										<a
											href="https://www.twilio.com/docs/messaging/a2p-10dlc"
											className="text-blue-600 underline"
											target="_blank"
											rel="noopener noreferrer"
										>
											Twilio's documentation
										</a>
									</li>
								</ol>
							</div>
						</>
					)}

					{status === "pending" && (
						<div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 max-w-md mx-auto">
							<p className="text-yellow-700 text-sm">
								Your campaign registration is being processed. This takes 1-3
								business days.
							</p>
						</div>
					)}

					{status === "approved" && (
						<div className="bg-green-50 border border-green-200 rounded-md p-4 max-w-md mx-auto">
							<p className="text-green-700 text-sm">
								Your campaign has been approved! You can now use your approved
								brand and campaign for messaging. 10DLC Phone numbers can be
								added to the Messaging Service.
							</p>
						</div>
					)}

					<div className="mt-6">
						{status === "pending" && (
							<Button
								variant="outline"
								onClick={onCheckStatus}
								disabled={isCheckingStatus}
								className="min-w-[150px] mx-auto"
							>
								{isCheckingStatus ? "Checking..." : "Check Status"}
							</Button>
						)}

						{status === "failed" && (
							<Button
								variant="default"
								onClick={handleFixCampaign}
								className="min-w-[150px] bg-blue-500 hover:bg-blue-600 text-white mx-auto"
							>
								Fix Campaign
							</Button>
						)}
					</div>
				</div>
			</Card>

			{/* Modal for fixing campaign registration */}
			{campaignRegistrationData && (
				<CampaignRegistrationModal
					isOpen={isModalOpen}
					onClose={handleModalClose}
					onSubmit={handleResubmit}
					defaultValues={campaignRegistrationData}
					isLoading={isResubmitting || false}
					error={error}
					brandName={brandName}
				/>
			)}
		</>
	);
}
