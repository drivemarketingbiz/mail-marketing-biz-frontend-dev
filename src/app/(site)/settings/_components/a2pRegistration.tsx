"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { A2PRegistration } from "@/interfaces/twilio";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
	Building2,
	CheckCircle,
	Info,
	User,
	RefreshCw,
	AlertCircle,
} from "lucide-react";

// Define the form schema
const formSchema = z
	.object({
		// Step 1: Business Information
		businessType: z.string().min(1, "Business type is required"),
		hasEIN: z.boolean(),
		ein: z.string().optional(),
		hasSecondaryProfile: z.boolean(),

		// Step 2: Business Details (only required if hasSecondaryProfile is true)
		businessDetails: z
			.object({
				legalBusinessName: z.string(),
				businessType: z.string(),
				industry: z.string(),
				websiteUrl: z.string(),
				regionsOfOperation: z.string(),
				businessAddress: z.string(),
			})
			.optional(),

		// Authorized Representative (only required if hasSecondaryProfile is true)
		authorizedRepresentative: z
			.object({
				name: z.string(),
				email: z.string(),
				phone: z.string(),
				title: z.string(),
			})
			.optional(),

		// Step 3: Campaign Information
		companyType: z.string().min(1, "Company type is required"),
		brandType: z.string().min(1, "Brand type is required"),
		campaignUseCase: z.string().min(1, "Campaign use case is required"),
		messagingService: z.string().min(1, "Messaging service is required"),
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
		endUserConsent: z
			.string()
			.min(1, "End user consent information is required"),
		optInMessage: z.string().min(1, "Opt-in message is required"),
	})
	.refine(
		(data) => {
			// Validate EIN only if hasEIN is true
			if (data.hasEIN) {
				return !!data.ein && data.ein.length > 0;
			}
			return true;
		},
		{
			message: "EIN is required when you have an EIN",
			path: ["ein"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.businessDetails &&
					!!data.businessDetails.legalBusinessName &&
					data.businessDetails.legalBusinessName.length > 0
				);
			}
			return true;
		},
		{
			message: "Legal business name is required",
			path: ["businessDetails", "legalBusinessName"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.businessDetails &&
					!!data.businessDetails.businessType &&
					data.businessDetails.businessType.length > 0
				);
			}
			return true;
		},
		{
			message: "Business type is required",
			path: ["businessDetails", "businessType"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.businessDetails &&
					!!data.businessDetails.industry &&
					data.businessDetails.industry.length > 0
				);
			}
			return true;
		},
		{
			message: "Industry is required",
			path: ["businessDetails", "industry"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				if (!data.businessDetails || !data.businessDetails.websiteUrl) {
					return false;
				}
				try {
					new URL(data.businessDetails.websiteUrl);
					return true;
				} catch (e) {
					return false;
				}
			}
			return true;
		},
		{
			message: "Must be a valid URL",
			path: ["businessDetails", "websiteUrl"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.businessDetails &&
					!!data.businessDetails.regionsOfOperation &&
					data.businessDetails.regionsOfOperation.length > 0
				);
			}
			return true;
		},
		{
			message: "Regions of operation are required",
			path: ["businessDetails", "regionsOfOperation"],
		}
	)
	.refine(
		(data) => {
			// Validate businessDetails only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.businessDetails &&
					!!data.businessDetails.businessAddress &&
					data.businessDetails.businessAddress.length > 0
				);
			}
			return true;
		},
		{
			message: "Business address is required",
			path: ["businessDetails", "businessAddress"],
		}
	)
	.refine(
		(data) => {
			// Validate authorizedRepresentative only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.authorizedRepresentative &&
					!!data.authorizedRepresentative.name &&
					data.authorizedRepresentative.name.length > 0
				);
			}
			return true;
		},
		{
			message: "Name is required",
			path: ["authorizedRepresentative", "name"],
		}
	)
	.refine(
		(data) => {
			// Validate authorizedRepresentative only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				if (
					!data.authorizedRepresentative ||
					!data.authorizedRepresentative.email
				) {
					return false;
				}
				return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
					data.authorizedRepresentative.email
				);
			}
			return true;
		},
		{
			message: "Must be a valid email",
			path: ["authorizedRepresentative", "email"],
		}
	)
	.refine(
		(data) => {
			// Validate authorizedRepresentative only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.authorizedRepresentative &&
					!!data.authorizedRepresentative.phone &&
					data.authorizedRepresentative.phone.length >= 10
				);
			}
			return true;
		},
		{
			message: "Phone number must be at least 10 digits",
			path: ["authorizedRepresentative", "phone"],
		}
	)
	.refine(
		(data) => {
			// Validate authorizedRepresentative only if hasSecondaryProfile is true
			if (data.hasSecondaryProfile) {
				return (
					!!data.authorizedRepresentative &&
					!!data.authorizedRepresentative.title &&
					data.authorizedRepresentative.title.length > 0
				);
			}
			return true;
		},
		{
			message: "Title is required",
			path: ["authorizedRepresentative", "title"],
		}
	);

interface A2PRegistrationProps {
	phoneNumber: string;
	a2pRegistration?: A2PRegistration;
	onRegistrationComplete: () => void;
}

export default function A2PRegistrationForm({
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
			brandType: a2pRegistration?.brandType || "",
			campaignUseCase: a2pRegistration?.campaignUseCase || "",
			messagingService: a2pRegistration?.messagingService || "",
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
		// If hasEIN is false, we don't need to validate the EIN field
		if (!values.hasEIN) {
			values.ein = ""; // Clear the EIN field
		}

		// If hasSecondaryProfile is false, we don't need to validate the businessDetails and authorizedRepresentative fields
		if (!values.hasSecondaryProfile) {
			// Set default empty values for businessDetails and authorizedRepresentative
			values.businessDetails = {
				legalBusinessName: "",
				businessType: "",
				industry: "",
				websiteUrl: "",
				regionsOfOperation: "",
				businessAddress: "",
			};
			values.authorizedRepresentative = {
				name: "",
				email: "",
				phone: "",
				title: "",
			};
		}

		// Ensure all required fields are set
		if (!values.brandType) {
			values.brandType = "Consumer"; // Default value
		}

		if (!values.campaignUseCase) {
			values.campaignUseCase = "Transactional"; // Default value
		}

		if (!values.messagingService) {
			values.messagingService = "Twilio"; // Default value
		}

		setIsSubmitting(true);
		saveA2PRegistration({ params: {}, body: values });
	};

	// Handle next step
	const handleNextStep = async () => {
		let fieldsToValidate: string[] = [];

		// Determine which fields to validate based on the current step
		if (currentStep === 1) {
			fieldsToValidate = ["businessType", "hasEIN", "hasSecondaryProfile"];

			// Only validate EIN if hasEIN is true
			if (form.watch("hasEIN")) {
				fieldsToValidate.push("ein");
			}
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
				setCurrentStep(3);
				return;
			}
		} else if (currentStep === 3) {
			fieldsToValidate = [
				"companyType",
				"brandType",
				"campaignUseCase",
				"messagingService",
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

		// Validate only the fields that are required based on user selections
		let hasErrors = false;

		// Special handling for form submission
		if (currentStep === 3) {
			// For the final step, we'll validate the entire form
			const result = await form.trigger();
			if (!result) {
				hasErrors = true;
			}
		} else {
			// For earlier steps, validate only the relevant fields
			for (const field of fieldsToValidate) {
				const fieldValid = await form.trigger(field as any);
				if (!fieldValid) {
					hasErrors = true;
				}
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
		}
	};

	// Handle previous step
	const handlePreviousStep = () => {
		// If we're on step 3 and hasSecondaryProfile is false, go back to step 1
		if (currentStep === 3 && !form.watch("hasSecondaryProfile")) {
			setCurrentStep(1);
		} else {
			setCurrentStep(currentStep - 1);
		}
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

	// Calculate progress percentage
	const calculateProgress = () => {
		if (a2pRegistration?.isRegistered) return 100;

		// If user doesn't need a secondary profile, we only have 2 steps (step 1 and step 3)
		const totalSteps = form.watch("hasSecondaryProfile") ? 3 : 2;

		// If we're on step 3 but there's no secondary profile, we're actually on the 2nd step of 2
		if (currentStep === 3 && !form.watch("hasSecondaryProfile")) {
			return Math.round((2 / totalSteps) * 100);
		}

		return Math.round((currentStep / totalSteps) * 100);
	};

	// Get step title
	const getStepTitle = (step: number) => {
		// If we're on step 3 but there's no secondary profile, adjust the display
		if (step === 3 && !form.watch("hasSecondaryProfile")) {
			return "Campaign Information";
		}

		switch (step) {
			case 1:
				return "Business Information";
			case 2:
				return "Business Details";
			case 3:
				return "Campaign Information";
			default:
				return "";
		}
	};

	// Get step icon
	const getStepIcon = (step: number) => {
		switch (step) {
			case 1:
				return <Building2 className="h-5 w-5" />;
			case 2:
				return <Building2 className="h-5 w-5" />;
			case 3:
				return <User className="h-5 w-5" />;
			default:
				return null;
		}
	};

	// If already registered, show status
	if (a2pRegistration?.isRegistered) {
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

				{statusDetails && (
					<Card className="bg-muted/50">
						<CardHeader className="pb-2">
							<CardTitle className="text-base">Registration Details</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{Object.entries(statusDetails).map(([key, value]) => (
									<div key={key} className="flex justify-between">
										<span className="font-medium">{key}:</span>
										<span>{String(value)}</span>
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
								Your A2P 10DLC registration has been approved. You can now send
								SMS messages with improved deliverability.
							</p>
						) : a2pRegistration.status === "pending" ? (
							<p>
								Your registration is being processed. This typically takes 1-3
								business days. You can check back later for updates.
							</p>
						) : a2pRegistration.status === "rejected" ? (
							<p>
								Your registration was rejected. Please review the details and
								try again with corrected information.
							</p>
						) : (
							<p>
								Your registration status is{" "}
								{a2pRegistration.status || "unknown"}. Please check back later
								for updates.
							</p>
						)}
					</AlertDescription>
				</Alert>

				<div className="space-y-4">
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
							<div className="flex justify-between">
								<span className="text-sm font-medium">Brand Type:</span>
								<span className="text-sm">{a2pRegistration.brandType}</span>
							</div>
							<div className="flex justify-between">
								<span className="text-sm font-medium">Campaign Use Case:</span>
								<span className="text-sm">
									{a2pRegistration.campaignUseCase}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-sm font-medium">Messaging Service:</span>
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
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<Card className="border-0 shadow-none">
			<CardContent className="p-0">
				{/* Progress indicator */}
				<div className="mb-8">
					<div className="flex items-center justify-between mb-2">
						<div className="flex items-center gap-2">
							<div className="bg-primary/10 p-2 rounded-full">
								{getStepIcon(currentStep)}
							</div>
							<h3 className="font-medium">
								{form.watch("hasSecondaryProfile") || currentStep !== 3 ? (
									<>
										Step {currentStep}: {getStepTitle(currentStep)}
									</>
								) : (
									<>Step 2 of 2: {getStepTitle(currentStep)}</>
								)}
							</h3>
						</div>
						<Badge variant="outline">{calculateProgress()}% Complete</Badge>
					</div>
					<div className="w-full bg-muted rounded-full h-2 mb-1">
						<div
							className="bg-primary h-2 rounded-full transition-all duration-300 ease-in-out"
							style={{ width: `${calculateProgress()}%` }}
						></div>
					</div>
					<div className="flex justify-between text-xs text-muted-foreground">
						{form.watch("hasSecondaryProfile") ? (
							<>
								<span>Step 1: Business Info</span>
								<span>Step 2: Business Details</span>
								<span>Step 3: Campaign Info</span>
							</>
						) : (
							<>
								<span>Step 1: Business Info</span>
								<span>Step 2: Campaign Info</span>
							</>
						)}
					</div>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						{currentStep === 1 && (
							<div className="space-y-6">
								<div className="bg-muted/50 p-4 rounded-lg mb-6">
									<h4 className="font-medium mb-2 flex items-center gap-2">
										<Info className="h-4 w-4 text-primary" />
										Business Information
									</h4>
									<p className="text-sm text-muted-foreground">
										This information is required for A2P 10DLC registration.
										Please provide accurate details about your business.
									</p>
								</div>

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

								<FormField
									control={form.control}
									name="hasEIN"
									render={({ field }) => (
										<FormItem className="space-y-3">
											<FormLabel>
												Do you have an Employer Identification Number (EIN)?
											</FormLabel>
											<FormControl>
												<RadioGroup
													onValueChange={(value) =>
														field.onChange(value === "true")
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

								{form.watch("hasEIN") && (
									<FormField
										control={form.control}
										name="ein"
										render={({ field }) => (
											<FormItem>
												<FormLabel>
													Employer Identification Number (EIN)
												</FormLabel>
												<FormControl>
													<Input placeholder="XX-XXXXXXX" {...field} />
												</FormControl>
												<FormDescription>
													Enter your 9-digit EIN in the format XX-XXXXXXX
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

						{currentStep === 2 && (
							<div className="space-y-6">
								{!form.watch("hasSecondaryProfile") ? (
									// If user doesn't need a secondary profile but somehow ended up on step 2
									<div className="space-y-6">
										<div className="bg-muted/50 p-4 rounded-lg mb-6">
											<h4 className="font-medium mb-2 flex items-center gap-2">
												<Info className="h-4 w-4 text-primary" />
												Secondary Profile Not Required
											</h4>
											<p className="text-sm text-muted-foreground">
												You've chosen not to create a secondary customer
												profile. You can proceed to the next step or go back to
												change your selection.
											</p>
										</div>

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
								) : (
									// Normal step 2 content for users who need a secondary profile
									<>
										<div className="bg-muted/50 p-4 rounded-lg mb-6">
											<h4 className="font-medium mb-2 flex items-center gap-2">
												<Building2 className="h-4 w-4 text-primary" />
												Business Details
											</h4>
											<p className="text-sm text-muted-foreground">
												Provide detailed information about your business and an
												authorized representative.
											</p>
										</div>

										<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
											<div className="space-y-6 md:col-span-2">
												<h4 className="font-medium text-sm border-b pb-2">
													Business Information
												</h4>

												<FormField
													control={form.control}
													name="businessDetails.legalBusinessName"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Legal Business Name</FormLabel>
															<FormControl>
																<Input
																	placeholder="Enter legal business name"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													<FormField
														control={form.control}
														name="businessDetails.businessType"
														render={({ field }) => (
															<FormItem>
																<FormLabel>Business Type</FormLabel>
																<Select
																	onValueChange={field.onChange}
																	defaultValue={field.value}
																>
																	<FormControl>
																		<SelectTrigger>
																			<SelectValue placeholder="Select business type" />
																		</SelectTrigger>
																	</FormControl>
																	<SelectContent>
																		<SelectItem value="Corporation">
																			Corporation
																		</SelectItem>
																		<SelectItem value="LLC">LLC</SelectItem>
																		<SelectItem value="Partnership">
																			Partnership
																		</SelectItem>
																		<SelectItem value="Sole Proprietorship">
																			Sole Proprietorship
																		</SelectItem>
																		<SelectItem value="Non-Profit">
																			Non-Profit
																		</SelectItem>
																		<SelectItem value="Government">
																			Government
																		</SelectItem>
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
																<Select
																	onValueChange={field.onChange}
																	defaultValue={field.value}
																>
																	<FormControl>
																		<SelectTrigger>
																			<SelectValue placeholder="Select industry" />
																		</SelectTrigger>
																	</FormControl>
																	<SelectContent>
																		<SelectItem value="Technology">
																			Technology
																		</SelectItem>
																		<SelectItem value="Healthcare">
																			Healthcare
																		</SelectItem>
																		<SelectItem value="Finance">
																			Finance
																		</SelectItem>
																		<SelectItem value="Retail">
																			Retail
																		</SelectItem>
																		<SelectItem value="Education">
																			Education
																		</SelectItem>
																		<SelectItem value="Manufacturing">
																			Manufacturing
																		</SelectItem>
																		<SelectItem value="Services">
																			Services
																		</SelectItem>
																		<SelectItem value="Other">Other</SelectItem>
																	</SelectContent>
																</Select>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>

												<FormField
													control={form.control}
													name="businessDetails.websiteUrl"
													render={({ field }) => (
														<FormItem>
															<FormLabel>Website URL</FormLabel>
															<FormControl>
																<Input
																	placeholder="https://example.com"
																	{...field}
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>

												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													<FormField
														control={form.control}
														name="businessDetails.regionsOfOperation"
														render={({ field }) => (
															<FormItem>
																<FormLabel>Regions of Operations</FormLabel>
																<FormControl>
																	<Input
																		placeholder="e.g., United States, Canada"
																		{...field}
																	/>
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
																	<Input
																		placeholder="Enter business address"
																		{...field}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>
											</div>

											<div className="space-y-6 md:col-span-2">
												<h4 className="font-medium text-sm border-b pb-2">
													Authorized Representative
												</h4>

												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													<FormField
														control={form.control}
														name="authorizedRepresentative.name"
														render={({ field }) => (
															<FormItem>
																<FormLabel>Full Name</FormLabel>
																<FormControl>
																	<Input
																		placeholder="Enter full name"
																		{...field}
																	/>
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
																<FormLabel>Job Title</FormLabel>
																<FormControl>
																	<Input
																		placeholder="e.g., CEO, Director"
																		{...field}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>

												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													<FormField
														control={form.control}
														name="authorizedRepresentative.email"
														render={({ field }) => (
															<FormItem>
																<FormLabel>Email Address</FormLabel>
																<FormControl>
																	<Input
																		placeholder="email@example.com"
																		{...field}
																	/>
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
																<FormLabel>Phone Number</FormLabel>
																<FormControl>
																	<Input
																		placeholder="+1 (555) 123-4567"
																		{...field}
																	/>
																</FormControl>
																<FormMessage />
															</FormItem>
														)}
													/>
												</div>
											</div>
										</div>

										<div className="flex justify-between mt-6">
											<Button
												type="button"
												variant="outline"
												onClick={handlePreviousStep}
											>
												Previous Step
											</Button>
											<Button type="button" onClick={handleNextStep}>
												Next Step
											</Button>
										</div>
									</>
								)}
							</div>
						)}

						{currentStep === 3 && (
							<div className="space-y-6">
								<div className="bg-muted/50 p-4 rounded-lg mb-6">
									<h4 className="font-medium mb-2 flex items-center gap-2">
										<User className="h-4 w-4 text-primary" />
										Campaign Information
									</h4>
									<p className="text-sm text-muted-foreground">
										Provide details about your messaging campaign, including
										sample messages and consent practices.
									</p>
								</div>

								<FormField
									control={form.control}
									name="companyType"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Company Type</FormLabel>
											<Select
												onValueChange={field.onChange}
												defaultValue={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select company type" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="forProfit">For Profit</SelectItem>
													<SelectItem value="nonProfit">Non-Profit</SelectItem>
													<SelectItem value="government">Government</SelectItem>
													<SelectItem value="publicCompany">
														Public Company
													</SelectItem>
													<SelectItem value="privateCompany">
														Private Company
													</SelectItem>
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="brandType"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Brand Type</FormLabel>
											<Select
												onValueChange={field.onChange}
												defaultValue={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select brand type" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="Consumer">Consumer</SelectItem>
													<SelectItem value="Business">Business</SelectItem>
													<SelectItem value="Government">Government</SelectItem>
													<SelectItem value="Non-Profit">Non-Profit</SelectItem>
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="campaignUseCase"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Campaign Use Case</FormLabel>
											<Select
												onValueChange={field.onChange}
												defaultValue={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select campaign use case" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="Marketing">Marketing</SelectItem>
													<SelectItem value="Transactional">
														Transactional
													</SelectItem>
													<SelectItem value="Promotional">
														Promotional
													</SelectItem>
													<SelectItem value="Educational">
														Educational
													</SelectItem>
													<SelectItem value="Government">Government</SelectItem>
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="messagingService"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Messaging Service</FormLabel>
											<Select
												onValueChange={field.onChange}
												defaultValue={field.value}
											>
												<FormControl>
													<SelectTrigger>
														<SelectValue placeholder="Select messaging service" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													<SelectItem value="Twilio">Twilio</SelectItem>
													<SelectItem value="Other">Other</SelectItem>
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
													className="min-h-[100px]"
												/>
											</FormControl>
											<FormDescription>
												Provide a detailed description of your messaging
												campaign.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<div className="space-y-4">
									<FormLabel>Sample Messages</FormLabel>
									<FormDescription>
										Provide at least 3 sample messages that you plan to send.
									</FormDescription>

									{form.watch("sampleMessages").map((_, index) => (
										<FormField
											key={index}
											control={form.control}
											name={`sampleMessages.${index}`}
											render={({ field }) => (
												<FormItem>
													<FormLabel>Sample Message {index + 1}</FormLabel>
													<FormControl>
														<Textarea
															placeholder={`Enter sample message ${index + 1}`}
															{...field}
															className="min-h-[80px]"
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>
									))}
								</div>

								<div className="space-y-4">
									<FormLabel>Message Content</FormLabel>
									<FormDescription>
										Indicate if your messages will include the following:
									</FormDescription>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
														<FormLabel>Includes Phone Numbers</FormLabel>
														<FormDescription>
															Messages will contain phone numbers
														</FormDescription>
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
														<FormLabel>Includes Links</FormLabel>
														<FormDescription>
															Messages will contain URLs or links
														</FormDescription>
													</div>
												</FormItem>
											)}
										/>
									</div>
								</div>

								<FormField
									control={form.control}
									name="endUserConsent"
									render={({ field }) => (
										<FormItem>
											<FormLabel>How End User Consent is Obtained</FormLabel>
											<FormControl>
												<Textarea
													placeholder="Describe how you obtain user consent"
													className="min-h-[100px]"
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
													className="min-h-[100px]"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Message sent to users when they opt-in to receive
												messages
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<Alert className="bg-amber-50 border-amber-200">
									<AlertCircle className="h-4 w-4 text-amber-600" />
									<AlertTitle className="text-amber-800">
										Before You Submit
									</AlertTitle>
									<AlertDescription className="text-amber-700">
										<p className="mb-2">
											Please review all information carefully before submitting.
											Registration approval typically takes 1-3 business days.
										</p>
										<p>All information must be accurate to avoid rejection.</p>
									</AlertDescription>
								</Alert>

								<div className="flex justify-between">
									<Button
										type="button"
										variant="outline"
										onClick={handlePreviousStep}
									>
										Previous Step
									</Button>
									<Button type="submit" loading={isSubmitting}>
										Submit Registration
									</Button>
								</div>
							</div>
						)}
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
