"use client";

import React from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { CampaignRegistrationForm } from "./campaign-registration-form";
import { CampaignRegistrationFormValues } from "./schema";

interface CampaignRegistrationModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (data: CampaignRegistrationFormValues) => void;
	defaultValues?: CampaignRegistrationFormValues;
	isLoading: boolean;
	brandName?: string;
	error?: string;
}

export function CampaignRegistrationModal({
	isOpen,
	onClose,
	onSubmit,
	defaultValues,
	isLoading,
	brandName,
	error,
}: CampaignRegistrationModalProps) {
	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>Fix Campaign Registration</DialogTitle>
				</DialogHeader>

				{error && (
					<div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
						<p className="text-red-600 text-sm font-medium">
							<span className="font-bold">Campaign Registration Errors:</span>{" "}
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
				)}

				<CampaignRegistrationForm
					defaultValues={defaultValues}
					onSubmit={onSubmit}
					onBack={onClose}
					isLoading={isLoading}
					brandName={brandName}
					isResubmission={true}
				/>
			</DialogContent>
		</Dialog>
	);
}
