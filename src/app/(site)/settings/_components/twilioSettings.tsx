"use client";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	CardFooter,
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
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Switch } from "@/components/ui/switch";
import { Response } from "@/interfaces/response";
import { TwilioCredentials } from "@/interfaces/twilio";
import {
	Phone,
	CheckCircle2,
	AlertCircle,
	ArrowRight,
	ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

const twilioSchema = z.object({
	phoneNumber: z.string().optional(),
	isActive: z.boolean().default(true),
});

export default function TwilioSettings() {
	const { toast } = useToast();
	const router = useRouter();

	const {
		data: twilioSettings,
		refetch,
		isLoading: isLoadingSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const form = useForm<z.infer<typeof twilioSchema>>({
		resolver: zodResolver(twilioSchema),
		defaultValues: {
			phoneNumber: twilioSettings?.data?.phoneNumber || "",
			isActive: twilioSettings?.data?.isActive ?? true,
		},
	});

	useEffect(() => {
		if (twilioSettings?.data) {
			form.reset({
				phoneNumber: twilioSettings.data.phoneNumber || "",
				isActive: twilioSettings.data.isActive ?? true,
			});
		}
	}, [twilioSettings, form]);

	const { mutate: saveTwilioSettings, isPending: isSaving } = useApiMutation<
		any,
		z.infer<typeof twilioSchema>
	>("/settings/twilio", "POST", {
		onSuccess: () => {
			toast({
				title: "Settings saved",
				description: "Your Twilio settings have been saved successfully.",
			});

			refetch();
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error saving settings",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
		},
	});

	const { mutate: generatePhoneNumber, isPending: isGenerating } =
		useApiMutation<any, any>("/settings/twilio/generate-phone-number", "POST", {
			onSuccess: () => {
				toast({
					title: "Phone number generated",
					description:
						"Your Twilio phone number has been generated successfully.",
				});

				refetch();

				// Show a toast suggesting to complete A2P registration
				setTimeout(() => {
					toast({
						title: "Complete A2P Registration",
						description:
							"Don't forget to complete your A2P 10DLC registration for better message deliverability.",
						action: (
							<Button
								variant="outline"
								size="sm"
								onClick={navigateToA2PRegistration}
							>
								Register Now
							</Button>
						),
						duration: 10000, // Show for 10 seconds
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

	const onSubmit = (values: z.infer<typeof twilioSchema>) => {
		saveTwilioSettings({ params: {}, body: values });
	};

	const handleGeneratePhoneNumber = () => {
		generatePhoneNumber({ params: {}, body: {} });
	};

	const navigateToA2PRegistration = () => {
		router.push("/settings/a2p-registration");
	};

	// Check if user has a phone number, regardless of active status
	const hasPhoneNumber = !!twilioSettings?.data?.phoneNumber;

	// Check if a2pRegistration exists and has isRegistered set to true
	const hasA2PRegistration =
		!!twilioSettings?.data?.a2pRegistration?.isRegistered;

	// Get registration status or default to 'pending'
	const registrationStatus =
		twilioSettings?.data?.a2pRegistration?.status || "pending";

	const formattedStatus =
		registrationStatus.charAt(0).toUpperCase() + registrationStatus.slice(1);

	// For debugging - remove in production
	console.log("Twilio Settings:", twilioSettings?.data);
	console.log("A2P Registration:", twilioSettings?.data?.a2pRegistration);

	// Show loading state while fetching data
	if (isLoadingSettings) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-32 w-full" />
			</div>
		);
	}

	return (
		<>
			<div className="space-y-4 bg-white p-4 rounded-2xl border border-gray-300">
				{hasPhoneNumber && (
					<div className="flex justify-end">
						<Badge
							variant={twilioSettings?.data?.isActive ? "default" : "secondary"}
						>
							{twilioSettings?.data?.isActive ? "Active" : "Inactive"}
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
								Generate a phone number to start sending SMS messages to your
								contacts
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
											<h4 className="font-medium text-sm">US-Based Number</h4>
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
											We'll create a Twilio subaccount and purchase a phone
											number for you. This is a one-time setup that enables all
											SMS features in your account.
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
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
							<div className="grid gap-4">
								<FormField
									control={form.control}
									name="phoneNumber"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Your Twilio Phone Number</FormLabel>
											<FormControl>
												<Input
													{...field}
													disabled
													value={twilioSettings?.data?.phoneNumber || ""}
												/>
											</FormControl>
											<FormDescription>
												This is the phone number that will be used to send SMS
												messages.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="isActive"
									render={({ field }) => (
										<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
											<div className="space-y-0.5">
												<FormLabel className="text-base">
													Enable SMS Messaging
												</FormLabel>
												<FormDescription>
													When enabled, your app can send SMS messages to your
													contacts.
												</FormDescription>
											</div>
											<FormControl>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</FormControl>
										</FormItem>
									)}
								/>
							</div>

							<div className="flex justify-end items-center">
								<Button type="submit" className="w-[200px]" loading={isSaving}>
									Save Settings
								</Button>
							</div>
						</form>
					</Form>
				)}
			</div>

			{/* A2P Registration Status Card */}
			{hasPhoneNumber && (
				<div className="mt-8">
					<Card>
						<CardHeader className="pb-3">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<div className="bg-primary/10 p-2 rounded-full">
										<Phone className="h-5 w-5 text-primary" />
									</div>
									<CardTitle>A2P 10DLC Registration</CardTitle>
								</div>
								{hasA2PRegistration && (
									<Badge
										variant={
											registrationStatus === "approved"
												? "default"
												: "secondary"
										}
									>
										{formattedStatus}
									</Badge>
								)}
							</div>
							<CardDescription className="pt-2">
								Register your phone number for A2P 10DLC messaging to ensure
								reliable delivery
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-muted-foreground mb-4">
								{hasA2PRegistration
									? registrationStatus === "approved"
										? "You have registered for A2P 10DLC. You can manage your registration settings by clicking the button below."
										: "Your A2P 10DLC registration is pending approval. You can check the status or update your registration by clicking the button below."
									: "Complete the A2P 10DLC registration process to improve message deliverability and avoid filtering."}
							</p>
						</CardContent>
						<CardFooter>
							<Button
								onClick={navigateToA2PRegistration}
								variant="outline"
								className="w-full gap-2"
							>
								{hasA2PRegistration
									? registrationStatus === "approved"
										? "Manage Registration"
										: "View Registration Status"
									: "Complete Registration"}
								<ArrowRight className="h-4 w-4" />
							</Button>
						</CardFooter>
					</Card>
				</div>
			)}
		</>
	);
}
