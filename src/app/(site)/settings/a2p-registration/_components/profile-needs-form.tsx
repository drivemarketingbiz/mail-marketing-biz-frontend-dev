import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProfileNeedsFormValues, profileNeedsSchema } from "./schema";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ExternalLinkIcon, InfoIcon } from "lucide-react";
import { useState, useEffect } from "react";

interface ProfileNeedsFormProps {
	defaultValues?: ProfileNeedsFormValues;
	onSubmit: (values: ProfileNeedsFormValues) => void;
	isLoading?: boolean;
}

export function ProfileNeedsForm({
	defaultValues,
	onSubmit,
	isLoading = false,
}: ProfileNeedsFormProps) {
	const [showTaxIdQuestion, setShowTaxIdQuestion] = useState(
		defaultValues?.isUSOrCanadaBusiness || false
	);
	const [hasTaxId, setHasTaxId] = useState<boolean | null>(
		defaultValues?.hasTaxId ?? null
	);
	const [showSecondaryProfileQuestion, setShowSecondaryProfileQuestion] =
		useState(defaultValues?.isUSOrCanadaBusiness !== undefined);
	const [isSecondaryProfile, setIsSecondaryProfile] = useState<boolean | null>(
		defaultValues?.isSecondaryProfile ?? null
	);

	const form = useForm<ProfileNeedsFormValues>({
		resolver: zodResolver(profileNeedsSchema),
		defaultValues: defaultValues || {
			isUSOrCanadaBusiness: false,
		},
	});

	const handleLocationChange = (value: boolean) => {
		form.setValue("isUSOrCanadaBusiness", value);
		setShowTaxIdQuestion(value);
		setShowSecondaryProfileQuestion(true);

		// Reset tax ID value if location changes to No
		if (!value) {
			form.setValue("hasTaxId", undefined);
			setHasTaxId(null);
		}
	};

	const handleTaxIdChange = (value: boolean) => {
		setHasTaxId(value);
		form.setValue("hasTaxId", value);
	};

	const handleSecondaryProfileChange = (value: boolean) => {
		setIsSecondaryProfile(value);
		form.setValue("isSecondaryProfile", value);
	};

	const handleSubmit = (data: ProfileNeedsFormValues) => {
		// Only proceed if both location and tax ID (when applicable) are answered
		if (data.isUSOrCanadaBusiness && hasTaxId === null) {
			return; // Don't submit if tax ID question is not answered
		}

		// Don't proceed if secondary profile question is not answered
		if (isSecondaryProfile === null) {
			return;
		}

		onSubmit({
			...data,
			hasTaxId: data.isUSOrCanadaBusiness ? hasTaxId! : undefined,
			isSecondaryProfile: isSecondaryProfile,
		});
	};

	// Disable the Continue button if required questions are not answered
	const isContinueDisabled =
		(showTaxIdQuestion && hasTaxId === null) ||
		(showSecondaryProfileQuestion && isSecondaryProfile === null) ||
		isLoading;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Determine profile needs</CardTitle>
				<CardDescription>
					Register your customer profile for US A2P Messaging. Get started by
					providing some information about your US A2P Messaging use case.{" "}
					<a
						href="https://support.twilio.com/hc/en-us/articles/1260803225669-How-do-I-register-for-A2P-10DLC-"
						target="_blank"
						rel="noopener noreferrer"
						className="text-primary inline-flex items-center hover:underline"
					>
						If you do not meet this criteria please read this
						<ExternalLinkIcon className="ml-1 h-3 w-3" />
					</a>
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className="space-y-6"
					>
						<FormField
							control={form.control}
							name="isUSOrCanadaBusiness"
							render={({ field }) => (
								<FormItem className="space-y-3">
									<FormLabel className="text-base font-semibold">
										Is the business entity you're registering located in the US
										and/or Canada?
									</FormLabel>
									<FormControl>
										<RadioGroup
											onValueChange={(value) =>
												handleLocationChange(value === "true")
											}
											defaultValue={field.value ? "true" : "false"}
											className="flex flex-col space-y-1"
										>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="true" />
												</FormControl>
												<FormLabel className="font-normal">Yes</FormLabel>
											</FormItem>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="false" />
												</FormControl>
												<FormLabel className="font-normal">No</FormLabel>
											</FormItem>
										</RadioGroup>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{showTaxIdQuestion && (
							<>
								<div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r">
									<div className="flex">
										<div className="flex-shrink-0">
											<InfoIcon className="h-5 w-5 text-blue-500" />
										</div>
										<div className="ml-3">
											<h3 className="text-sm font-medium text-blue-800">
												Notice for US or Canadian customers with Tax ID!
											</h3>
											<div className="mt-2 text-sm text-blue-700">
												<p>
													US or Canadian customers who have a Tax ID need to
													register for a Low Volume Standard or Standard brand
													to send messages to the US.
												</p>
												<p className="mt-1">
													US or Canadian customers who do not have a tax ID,
													need to register for a Sole Proprietor brand to send
													messages to the US.
												</p>
											</div>
										</div>
									</div>
								</div>

								<div className="space-y-3">
									<FormLabel className="text-base font-semibold">
										Does the business you're registering have a tax ID (Ex. US
										EIN)?
									</FormLabel>
									<p className="text-sm text-muted-foreground">
										You can find your US EIN on your W-2 or W-9.
									</p>
									<RadioGroup
										onValueChange={(value) =>
											handleTaxIdChange(value === "true")
										}
										value={
											hasTaxId === null
												? undefined
												: hasTaxId
												? "true"
												: "false"
										}
										className="flex flex-col space-y-1"
									>
										<FormItem className="flex items-center space-x-3 space-y-0">
											<FormControl>
												<RadioGroupItem value="true" />
											</FormControl>
											<FormLabel className="font-normal">
												Yes, the business I'm registering has a tax ID
											</FormLabel>
										</FormItem>
										<FormItem className="flex items-center space-x-3 space-y-0">
											<FormControl>
												<RadioGroupItem value="false" />
											</FormControl>
											<FormLabel className="font-normal">
												No, the business I'm registering does not have a tax ID
											</FormLabel>
										</FormItem>
									</RadioGroup>
								</div>
							</>
						)}

						{showSecondaryProfileQuestion && (
							<div className="space-y-3">
								<FormLabel className="text-base font-semibold">
									Would you like to register a Secondary customer profile?
								</FormLabel>
								<RadioGroup
									onValueChange={(value) =>
										handleSecondaryProfileChange(value === "true")
									}
									value={
										isSecondaryProfile === null
											? undefined
											: isSecondaryProfile
											? "true"
											: "false"
									}
									className="flex flex-col space-y-1"
								>
									<FormItem className="flex items-center space-x-3 space-y-0">
										<FormControl>
											<RadioGroupItem value="true" />
										</FormControl>
										<FormLabel className="font-normal">
											Yes, I would like to register as a Secondary customer
											profile
										</FormLabel>
									</FormItem>
									<FormItem className="flex items-center space-x-3 space-y-0">
										<FormControl>
											<RadioGroupItem value="false" />
										</FormControl>
										<FormLabel className="font-normal">
											No, I would like to register as a Primary customer profile
										</FormLabel>
									</FormItem>
								</RadioGroup>

								{isSecondaryProfile && (
									<div className="border-l-4 border-amber-500 bg-amber-50 p-4 rounded-r mt-2">
										<div className="flex">
											<div className="flex-shrink-0">
												<InfoIcon className="h-5 w-5 text-amber-500" />
											</div>
											<div className="ml-3">
												<h3 className="text-sm font-medium text-amber-800">
													Secondary Customer Profile
												</h3>
												<div className="mt-2 text-sm text-amber-700">
													<p>
														You're registering a Secondary customer profile.
														This means you'll need to provide the Primary
														customer profile's information during the
														registration process.
													</p>
												</div>
											</div>
										</div>
									</div>
								)}
							</div>
						)}

						<div className="flex justify-end">
							<Button
								type="submit"
								disabled={isContinueDisabled}
								loading={isLoading}
							>
								Continue
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
