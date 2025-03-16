import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { A2PRegistrationFormValues } from "./schema";
import { useState } from "react";

interface ReviewSubmitFormProps {
	formData: Partial<A2PRegistrationFormValues>;
	onSubmit: () => void;
	onBack: () => void;
	isLoading?: boolean;
}

export function ReviewSubmitForm({
	formData,
	onSubmit,
	onBack,
	isLoading = false,
}: ReviewSubmitFormProps) {
	const [termsAccepted, setTermsAccepted] = useState(false);

	const handleSubmit = () => {
		if (termsAccepted) {
			onSubmit();
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>Review Starter Customer Profile Details</CardTitle>
				<CardDescription>
					Review your information before submitting for verification
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="space-y-8">
					{/* Contact Information */}
					<div>
						<h3 className="text-lg font-semibold mb-4">Contact information</h3>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Name
								</h4>
								<p className="text-base">
									{formData.businessDetails?.firstName}{" "}
									{formData.businessDetails?.lastName}
								</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Email
								</h4>
								<p className="text-base">
									{formData.businessDetails?.businessEmail}
								</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Phone number
								</h4>
								<p className="text-base">
									+{formData.businessDetails?.countryCode}{" "}
									{formData.businessDetails?.businessPhoneNumber}
								</p>
							</div>
						</div>
					</div>

					{/* Business Address */}
					<div>
						<h3 className="text-lg font-semibold mb-4">Business Address</h3>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Country
								</h4>
								<p className="text-base">{formData.businessAddress?.country}</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Street address
								</h4>
								<p className="text-base">
									{formData.businessAddress?.streetAddress}
								</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Street address line 2
								</h4>
								<p className="text-base">
									{formData.businessAddress?.streetAddressLine2 || "-"}
								</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									City
								</h4>
								<p className="text-base">{formData.businessAddress?.city}</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									State/Province/Region
								</h4>
								<p className="text-base">
									{formData.businessAddress?.stateProvinceRegion}
								</p>
							</div>
							<div>
								<h4 className="text-sm font-medium text-muted-foreground">
									Postal code
								</h4>
								<p className="text-base">
									{formData.businessAddress?.postalZipCode}
								</p>
							</div>
						</div>
					</div>

					{/* Terms and Conditions */}
					<div className="space-y-4 pt-4 border-t">
						<div className="flex items-start space-x-3">
							<Checkbox
								id="terms"
								checked={termsAccepted}
								onCheckedChange={(checked) =>
									setTermsAccepted(checked as boolean)
								}
							/>
							<div className="grid gap-1.5 leading-none">
								<Label
									htmlFor="terms"
									className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
								>
									I declare that the information provided is accurate. I
									acknowledge that Twilio will be processing the information
									provided for the purposes of identity verification, and that
									Twilio reserves the right to retain the Customer Profile
									information after account closure in the case of a traceback
									from a regulatory authority or equivalent.
								</Label>
							</div>
						</div>
						<p className="text-sm text-muted-foreground">
							Twilio will process your personal data according to the{" "}
							<a
								href="https://www.twilio.com/legal/privacy"
								target="_blank"
								rel="noopener noreferrer"
								className="text-primary hover:underline"
							>
								Twilio Privacy Statement
							</a>
						</p>
					</div>

					<div className="flex justify-between pt-6">
						<Button type="button" variant="outline" onClick={onBack}>
							Back
						</Button>
						<Button
							type="button"
							onClick={handleSubmit}
							disabled={isLoading || !termsAccepted}
						>
							{isLoading ? "Submitting..." : "Submit for review"}
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
