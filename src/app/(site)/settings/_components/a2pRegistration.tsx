"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { A2PRegistration } from "@/interfaces/twilio";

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
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Building2, CheckCircle, Info, User, RefreshCw } from "lucide-react";

// Define the form schema
const formSchema = z.object({
	// Step 1: Business Information
	businessType: z.string().min(1, "Business type is required"),
	hasEIN: z.boolean(),
	ein: z
		.string()
		.optional()
		.refine((val) => val !== undefined && val.length > 0, {
			message: "EIN is required when you have an EIN",
		}),
	hasSecondaryProfile: z.boolean(),

	// Step 2: Business Details (only required if hasSecondaryProfile is true)
	businessDetails: z
		.object({
			legalBusinessName: z.string().min(1, "Legal business name is required"),
			businessType: z.string().min(1, "Business type is required"),
			industry: z.string().min(1, "Industry is required"),
			websiteUrl: z.string().url("Must be a valid URL"),
			regionsOfOperation: z
				.string()
				.min(1, "Regions of operation are required"),
			businessAddress: z.string().min(1, "Business address is required"),
		})
		.optional(),

	// Authorized Representative (only required if hasSecondaryProfile is true)
	authorizedRepresentative: z
		.object({
			name: z.string().min(1, "Name is required"),
			email: z.string().email("Must be a valid email"),
			phone: z.string().min(10, "Phone number must be at least 10 digits"),
			title: z.string().min(1, "Title is required"),
		})
		.optional(),

	// Step 3: Campaign Information
	companyType: z.string().min(1, "Company type is required"),
	campaignDescription: z
		.string()
		.min(20, "Campaign description must be at least 20 characters"),
	sampleMessages: z
		.array(z.string().min(1, "Sample message is required"))
		.min(3, "At least 3 sample messages are required"),
	messageContents: z.object({
		includesPhoneNumbers: z.boolean(),
		includesLinks: z.boolean(),
	}),
	endUserConsent: z.string().min(1, "End user consent information is required"),
	optInMessage: z.string().min(1, "Opt-in message is required"),
});

interface A2PRegistrationProps {
	phoneNumber: string;
	a2pRegistration?: A2PRegistration;
	onRegistrationComplete: () => void;
}

export default function A2PRegistrationForm({
	phoneNumber,
	a2pRegistration,
	onRegistrationComplete,
}: A2PRegistrationProps) {
	const { toast } = useToast();
	const [currentStep, setCurrentStep] = useState(1);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [statusDetails, setStatusDetails] = useState<any>(null);

	// Initialize form with existing data or defaults
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		mode: "onBlur",
		criteriaMode: "all",
		defaultValues: {
			businessType: a2pRegistration?.businessType || "US/Canada",
			hasEIN: a2pRegistration?.hasEIN || false,
			ein: a2pRegistration?.ein || "",
			hasSecondaryProfile: a2pRegistration?.hasSecondaryProfile || false,
			businessDetails: {
				legalBusinessName:
					a2pRegistration?.businessDetails?.legalBusinessName || "",
				businessType: a2pRegistration?.businessDetails?.businessType || "",
				industry: a2pRegistration?.businessDetails?.industry || "",
				websiteUrl: a2pRegistration?.businessDetails?.websiteUrl || "",
				regionsOfOperation:
					a2pRegistration?.businessDetails?.regionsOfOperation || "",
				businessAddress:
					a2pRegistration?.businessDetails?.businessAddress || "",
			},
			authorizedRepresentative: {
				name: a2pRegistration?.authorizedRepresentative?.name || "",
				email: a2pRegistration?.authorizedRepresentative?.email || "",
				phone: a2pRegistration?.authorizedRepresentative?.phone || "",
				title: a2pRegistration?.authorizedRepresentative?.title || "",
			},
			companyType: a2pRegistration?.companyType || "",
			campaignDescription: a2pRegistration?.campaignDescription || "",
			sampleMessages: a2pRegistration?.sampleMessages || ["", "", ""],
			messageContents: {
				includesPhoneNumbers:
					a2pRegistration?.messageContents?.includesPhoneNumbers || false,
				includesLinks: a2pRegistration?.messageContents?.includesLinks || false,
			},
			endUserConsent: a2pRegistration?.endUserConsent || "",
			optInMessage: a2pRegistration?.optInMessage || "",
		},
	});

	// API mutation for saving A2P registration
	const { mutate: saveA2PRegistration } = useApiMutation<
		any,
		z.infer<typeof formSchema>
	>("/settings/twilio/a2p-registration", "POST", {
		onSuccess: () => {
			toast({
				title: "A2P Registration Submitted",
				description:
					"Your A2P 10DLC registration has been submitted successfully.",
			});
			onRegistrationComplete();
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error submitting registration",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
			setIsSubmitting(false);
		},
	});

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

	// Handle form submission
	const onSubmit = (values: z.infer<typeof formSchema>) => {
		setIsSubmitting(true);
		saveA2PRegistration({ params: {}, body: values });
	};

	// Handle next step
	const handleNextStep = async () => {
		let fieldsToValidate: string[] = [];

		// Determine which fields to validate based on the current step
		if (currentStep === 1) {
			fieldsToValidate = ["businessType", "hasEIN"];

			// Only validate EIN if hasEIN is true
			if (form.watch("hasEIN")) {
				fieldsToValidate.push("ein");
			}

			fieldsToValidate.push("hasSecondaryProfile");
		} else if (currentStep === 2) {
			// Only validate business details and authorized representative if hasSecondaryProfile is true
			if (form.watch("hasSecondaryProfile")) {
				fieldsToValidate = [
					"businessDetails.legalBusinessName",
					"businessDetails.businessType",
					"businessDetails.industry",
					"businessDetails.websiteUrl",
					"businessDetails.regionsOfOperation",
					"businessDetails.businessAddress",
					"authorizedRepresentative.name",
					"authorizedRepresentative.email",
					"authorizedRepresentative.phone",
					"authorizedRepresentative.title",
				];
			} else {
				// Skip validation if secondary profile is not needed
				setCurrentStep(currentStep + 1);
				return;
			}
		} else if (currentStep === 3) {
			fieldsToValidate = [
				"companyType",
				"campaignDescription",
				"sampleMessages.0",
				"sampleMessages.1",
				"sampleMessages.2",
				"messageContents.includesPhoneNumbers",
				"messageContents.includesLinks",
				"endUserConsent",
				"optInMessage",
			];
		}

		// Validate each field individually to ensure all errors are shown
		let hasErrors = false;
		for (const field of fieldsToValidate) {
			const fieldValid = await form.trigger(field as any);
			if (!fieldValid) {
				hasErrors = true;
			}
		}

		if (!hasErrors) {
			// If we're on step 1 and hasSecondaryProfile is false, skip step 2
			if (currentStep === 1 && !form.watch("hasSecondaryProfile")) {
				setCurrentStep(3); // Skip to step 3
			} else {
				setCurrentStep(currentStep + 1);
			}
		} else {
			// Show a toast with error message
			toast({
				variant: "destructive",
				title: "Validation Error",
				description:
					"Please fix the errors before proceeding to the next step.",
			});

			// Log the errors for debugging
			console.log("Form errors:", form.formState.errors);
		}
	};

	// Handle previous step
	const handlePreviousStep = () => {
		setCurrentStep(currentStep - 1);
	};

	// Handle checking the status
	const handleCheckStatus = () => {
		checkRegistrationStatus({ params: {}, body: {} });
	};

	// Effect to check the status when the component mounts if already registered
	useEffect(() => {
		if (
			a2pRegistration?.isRegistered &&
			a2pRegistration?.status === "pending"
		) {
			handleCheckStatus();
		}
	}, [a2pRegistration]);

	// Get registration status badge
	const getStatusBadge = () => {
		if (!a2pRegistration?.status) return null;

		const variants: Record<
			string,
			"default" | "destructive" | "secondary" | "outline"
		> = {
			pending: "secondary",
			approved: "default",
			rejected: "destructive",
			incomplete: "outline",
		};

		return (
			<Badge variant={variants[a2pRegistration.status]}>
				{a2pRegistration.status.charAt(0).toUpperCase() +
					a2pRegistration.status.slice(1)}
			</Badge>
		);
	};

	// Function to display form errors
	const displayFormErrors = () => {
		const errors = form.formState.errors;
		if (Object.keys(errors).length === 0) return null;

		// Collect all error messages
		const errorMessages: string[] = [];

		// Process errors
		Object.entries(errors).forEach(([field, error]) => {
			// Handle nested errors (like businessDetails.*)
			if (field.includes(".")) {
				// Skip if we're not on the relevant step
				const parentField = field.split(".")[0];
				if (
					(currentStep === 1 &&
						parentField !== "businessDetails" &&
						parentField !== "authorizedRepresentative") ||
					(currentStep === 2 &&
						parentField !== "businessDetails" &&
						parentField !== "authorizedRepresentative") ||
					(currentStep === 3 &&
						parentField !== "messageContents" &&
						parentField !== "sampleMessages")
				) {
					return;
				}

				const nestedError = error as Record<string, { message: string }>;
				if (nestedError.message) {
					errorMessages.push(
						`${field.split(".").join(" ")}: ${nestedError.message}`
					);
				}
			}
			// Handle array field errors (like sampleMessages[0])
			else if (field === "sampleMessages") {
				const arrayErrors = error as Record<string, any>;
				if (arrayErrors.message) {
					errorMessages.push(`Sample Messages: ${arrayErrors.message}`);
				} else if (arrayErrors.types) {
					// Handle array validation errors
					errorMessages.push(
						`Sample Messages: Please provide at least 3 sample messages`
					);
				}
			}
			// Handle regular errors
			else {
				// Skip if we're not on the relevant step
				if (
					(currentStep === 1 &&
						!["businessType", "hasEIN", "ein", "hasSecondaryProfile"].includes(
							field
						)) ||
					(currentStep === 2 &&
						!["businessDetails", "authorizedRepresentative"].includes(field)) ||
					(currentStep === 3 &&
						![
							"companyType",
							"campaignDescription",
							"sampleMessages",
							"messageContents",
							"endUserConsent",
							"optInMessage",
						].includes(field))
				) {
					return;
				}

				const fieldError = error as { message?: string };
				if (fieldError.message) {
					// Format field name for display (e.g., "businessType" -> "Business Type")
					const formattedField = field
						.replace(/([A-Z])/g, " $1")
						.replace(/^./, (str) => str.toUpperCase());
					errorMessages.push(`${formattedField}: ${fieldError.message}`);
				}
			}
		});

		if (errorMessages.length === 0) return null;

		return (
			<Alert variant="destructive" className="mb-4">
				<AlertTitle>Please fix the following errors:</AlertTitle>
				<AlertDescription>
					<ul className="list-disc pl-5 mt-2">
						{errorMessages.map((message, index) => (
							<li key={index}>{message}</li>
						))}
					</ul>
				</AlertDescription>
			</Alert>
		);
	};

	// Step 2: Business Details and Authorized Representative
	const renderStep2 = () => {
		// If hasSecondaryProfile is false, this step should be skipped
		// This is a fallback in case the user navigates back to this step
		if (!form.watch("hasSecondaryProfile")) {
			return (
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h3 className="text-lg font-medium">
							Secondary Profile Not Required
						</h3>
					</div>
					<p className="text-sm text-muted-foreground">
						You have chosen not to create a secondary customer profile. You can
						go back to change this option or continue to the next step.
					</p>
					<div className="flex justify-between mt-6">
						<Button
							type="button"
							variant="outline"
							onClick={handlePreviousStep}
						>
							Previous Step
						</Button>
						<Button type="button" onClick={() => setCurrentStep(3)}>
							Next Step
						</Button>
					</div>
				</div>
			);
		}

		return (
			<div className="space-y-4">
				{displayFormErrors()}
				<div className="flex items-center gap-2 mb-4">
					<h3 className="text-lg font-medium">Business Details</h3>
				</div>

				{/* Business Details Fields */}
				<FormField
					control={form.control}
					name="businessDetails.legalBusinessName"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Legal Business Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter legal business name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				{/* Rest of business details fields */}
				<FormField
					control={form.control}
					name="businessDetails.businessType"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Business Type</FormLabel>
							<Select onValueChange={field.onChange} defaultValue={field.value}>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder="Select business type" />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									<SelectItem value="Corporation">Corporation</SelectItem>
									<SelectItem value="LLC">LLC</SelectItem>
									<SelectItem value="Partnership">Partnership</SelectItem>
									<SelectItem value="Sole Proprietorship">
										Sole Proprietorship
									</SelectItem>
									<SelectItem value="Non-Profit">Non-Profit</SelectItem>
									<SelectItem value="Government">Government</SelectItem>
								</SelectContent>
							</Select>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="businessDetails.industry"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Industry</FormLabel>
							<Select onValueChange={field.onChange} defaultValue={field.value}>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder="Select industry" />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									<SelectItem value="Technology">Technology</SelectItem>
									<SelectItem value="Healthcare">Healthcare</SelectItem>
									<SelectItem value="Finance">Finance</SelectItem>
									<SelectItem value="Retail">Retail</SelectItem>
									<SelectItem value="Education">Education</SelectItem>
									<SelectItem value="Manufacturing">Manufacturing</SelectItem>
									<SelectItem value="Services">Services</SelectItem>
									<SelectItem value="Other">Other</SelectItem>
								</SelectContent>
							</Select>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="businessDetails.websiteUrl"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Website URL</FormLabel>
							<FormControl>
								<Input placeholder="https://example.com" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="businessDetails.regionsOfOperation"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Regions of Operations</FormLabel>
							<FormControl>
								<Input placeholder="e.g., United States, Canada" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="businessDetails.businessAddress"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Business Address</FormLabel>
							<FormControl>
								<Textarea
									placeholder="Enter complete business address"
									className="resize-none"
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<div className="flex items-center gap-2 mb-4 mt-8">
					<h3 className="text-lg font-medium">Authorized Representative</h3>
				</div>

				{/* Authorized Representative Fields */}
				<FormField
					control={form.control}
					name="authorizedRepresentative.name"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Name</FormLabel>
							<FormControl>
								<Input placeholder="Enter full name" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="authorizedRepresentative.email"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Email</FormLabel>
							<FormControl>
								<Input placeholder="Enter email address" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="authorizedRepresentative.phone"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Phone</FormLabel>
							<FormControl>
								<Input placeholder="Enter phone number" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="authorizedRepresentative.title"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Title</FormLabel>
							<FormControl>
								<Input placeholder="Enter job title" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<div className="flex justify-between mt-6">
					<Button type="button" variant="outline" onClick={handlePreviousStep}>
						Previous Step
					</Button>
					<Button type="button" onClick={handleNextStep}>
						Next Step
					</Button>
				</div>
			</div>
		);
	};

	// Step 3: Campaign Information
	const renderStep3 = () => (
		<div className="space-y-4">
			{displayFormErrors()}

			<FormField
				control={form.control}
				name="companyType"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Company Type</FormLabel>
						<Select onValueChange={field.onChange} defaultValue={field.value}>
							<FormControl>
								<SelectTrigger>
									<SelectValue placeholder="Select company type" />
								</SelectTrigger>
							</FormControl>
							<SelectContent>
								<SelectItem value="forProfit">For Profit</SelectItem>
								<SelectItem value="nonProfit">Non-Profit</SelectItem>
								<SelectItem value="government">Government</SelectItem>
								<SelectItem value="publicCompany">Public Company</SelectItem>
								<SelectItem value="privateCompany">Private Company</SelectItem>
							</SelectContent>
						</Select>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="campaignDescription"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Campaign Description</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Describe your messaging campaign"
								{...field}
							/>
						</FormControl>
						<FormDescription>
							Provide a detailed description of your messaging campaign.
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className="space-y-2">
				<FormLabel>Sample Messages (at least 3)</FormLabel>
				<FormDescription>
					Provide at least 3 sample messages that will be sent through this
					campaign.
				</FormDescription>

				{[0, 1, 2].map((index) => (
					<FormField
						key={index}
						control={form.control}
						name={`sampleMessages.${index}`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<Textarea
										placeholder={`Sample message ${index + 1}`}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				))}
			</div>

			<FormField
				control={form.control}
				name="messageContents.includesPhoneNumbers"
				render={({ field }) => (
					<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
						<FormControl>
							<Checkbox
								checked={field.value}
								onCheckedChange={field.onChange}
							/>
						</FormControl>
						<div className="space-y-1 leading-none">
							<FormLabel>Messages will include phone numbers</FormLabel>
						</div>
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="messageContents.includesLinks"
				render={({ field }) => (
					<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
						<FormControl>
							<Checkbox
								checked={field.value}
								onCheckedChange={field.onChange}
							/>
						</FormControl>
						<div className="space-y-1 leading-none">
							<FormLabel>Messages will include links</FormLabel>
						</div>
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="endUserConsent"
				render={({ field }) => (
					<FormItem>
						<FormLabel>How End User Consent is Obtained</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Describe how you obtain user consent"
								className="resize-none"
								{...field}
							/>
						</FormControl>
						<FormDescription>
							Explain how users opt-in to receive messages from you
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="optInMessage"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Opt-In Message</FormLabel>
						<FormControl>
							<Textarea
								placeholder="Enter your opt-in message"
								className="resize-none"
								{...field}
							/>
						</FormControl>
						<FormDescription>
							Message sent to users when they opt-in to receive messages
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>

			<div className="flex justify-between">
				<Button type="button" variant="outline" onClick={handlePreviousStep}>
					Previous Step
				</Button>
				<Button type="submit" loading={isSubmitting}>
					Submit Registration
				</Button>
			</div>
		</div>
	);

	return (
		<Card className="w-full mt-6">
			<CardHeader>
				<div className="flex items-center justify-between">
					<div className="space-y-1">
						<CardTitle className="text-2xl">A2P 10DLC Registration</CardTitle>
						<CardDescription>
							Register your phone number ({phoneNumber}) for A2P 10DLC to ensure
							compliance with carrier requirements
						</CardDescription>
					</div>
					{getStatusBadge()}
				</div>
			</CardHeader>
			<CardContent>
				{a2pRegistration?.status === "approved" ? (
					<Alert className="mb-4">
						<CheckCircle className="h-4 w-4" />
						<AlertTitle>Registration Approved</AlertTitle>
						<AlertDescription>
							Your A2P 10DLC registration has been approved. Your phone number
							is now ready to send messages.
						</AlertDescription>
					</Alert>
				) : a2pRegistration?.status === "rejected" ? (
					<Alert className="mb-4" variant="destructive">
						<AlertTitle>Registration Rejected</AlertTitle>
						<AlertDescription>
							Your A2P 10DLC registration has been rejected. Please review the
							details and try again.
							{statusDetails && (
								<div className="mt-2">
									<p>
										<strong>Brand Status:</strong> {statusDetails.brandStatus}
									</p>
									<p>
										<strong>Campaign Status:</strong>{" "}
										{statusDetails.campaignStatus}
									</p>
								</div>
							)}
						</AlertDescription>
					</Alert>
				) : a2pRegistration?.status === "pending" ? (
					<Alert className="mb-4">
						<AlertTitle>Registration Pending</AlertTitle>
						<AlertDescription>
							Your A2P 10DLC registration is pending approval. This process can
							take 1-3 business days.
							{statusDetails && (
								<div className="mt-2">
									<p>
										<strong>Brand Status:</strong> {statusDetails.brandStatus}
									</p>
									<p>
										<strong>Campaign Status:</strong>{" "}
										{statusDetails.campaignStatus}
									</p>
								</div>
							)}
							<Button
								variant="outline"
								size="sm"
								className="mt-2"
								onClick={handleCheckStatus}
								disabled={isStatusPending}
								loading={isStatusPending}
							>
								<RefreshCw className="mr-2 h-4 w-4" />
								Check Status
							</Button>
						</AlertDescription>
					</Alert>
				) : a2pRegistration?.isRegistered ? (
					<Alert className="mb-4">
						<AlertTitle>Registration Status Unknown</AlertTitle>
						<AlertDescription>
							We couldn't determine the current status of your A2P 10DLC
							registration.
							<Button
								variant="outline"
								size="sm"
								className="mt-2"
								onClick={handleCheckStatus}
								disabled={isStatusPending}
								loading={isStatusPending}
							>
								<RefreshCw className="mr-2 h-4 w-4" />
								Check Status
							</Button>
						</AlertDescription>
					</Alert>
				) : (
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
							{currentStep === 1 && (
								<div className="space-y-6">
									{displayFormErrors()}
									<Alert>
										<Info className="h-4 w-4" />
										<AlertTitle>A2P 10DLC Registration Required</AlertTitle>
										<AlertDescription>
											To comply with carrier requirements, you need to register
											your phone number for A2P 10DLC. This registration is
											required to send SMS messages to US phone numbers.
										</AlertDescription>
									</Alert>

									<FormField
										control={form.control}
										name="businessType"
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Is your business located in the US/Canada?
												</FormLabel>
												<FormControl>
													<RadioGroup
														onValueChange={field.onChange}
														defaultValue={field.value}
														className="flex flex-col space-y-1"
													>
														<FormItem className="flex items-center space-x-3 space-y-0">
															<FormControl>
																<RadioGroupItem value="US/Canada" />
															</FormControl>
															<FormLabel className="font-normal">Yes</FormLabel>
														</FormItem>
														<FormItem className="flex items-center space-x-3 space-y-0">
															<FormControl>
																<RadioGroupItem value="Other" />
															</FormControl>
															<FormLabel className="font-normal">No</FormLabel>
														</FormItem>
													</RadioGroup>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									{form.watch("businessType") === "US/Canada" && (
										<FormField
											control={form.control}
											name="hasEIN"
											render={({ field }) => (
												<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
													<FormControl>
														<Checkbox
															checked={field.value}
															onCheckedChange={field.onChange}
														/>
													</FormControl>
													<div className="space-y-1 leading-none">
														<FormLabel>
															Does your business have an EIN (Employer
															Identification Number)?
														</FormLabel>
														<FormDescription>
															If not, you'll be registered as a Sole
															Proprietorship
														</FormDescription>
													</div>
												</FormItem>
											)}
										/>
									)}

									{form.watch("hasEIN") && (
										<FormField
											control={form.control}
											name="ein"
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														EIN (Employer Identification Number)
													</FormLabel>
													<FormControl>
														<Input
															placeholder="Enter your 9-digit EIN"
															{...field}
														/>
													</FormControl>
													<FormDescription>
														Enter your 9-digit EIN without dashes
													</FormDescription>
													<FormMessage />
												</FormItem>
											)}
										/>
									)}

									<FormField
										control={form.control}
										name="hasSecondaryProfile"
										render={({ field }) => (
											<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
												<FormControl>
													<Checkbox
														checked={field.value}
														onCheckedChange={field.onChange}
													/>
												</FormControl>
												<div className="space-y-1 leading-none">
													<FormLabel>
														Create a secondary customer profile
													</FormLabel>
													<FormDescription>
														Required for A2P 10DLC registration
													</FormDescription>
												</div>
											</FormItem>
										)}
									/>

									<div className="flex justify-end">
										<Button type="button" onClick={handleNextStep}>
											Next Step
										</Button>
									</div>
								</div>
							)}

							{currentStep === 2 && renderStep2()}

							{currentStep === 3 && renderStep3()}
						</form>
					</Form>
				)}
			</CardContent>
		</Card>
	);
}
