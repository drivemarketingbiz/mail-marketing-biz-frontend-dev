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
	Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { A2PRegistrationResponse } from "@/interfaces/a2p-registration";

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

	// Fetch A2P registration status if phone number exists
	const {
		data: a2pRegistration,
		refetch: refetchA2PRegistration,
		isLoading: isLoadingA2PRegistration,
	} = useApiQuery<Response<A2PRegistrationResponse>>(
		["a2p-registration"],
		"/settings/a2p-registration",
		{
			enabled: !!twilioSettings?.data?.phoneNumber,
		}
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

				// Show a toast explaining A2P registration requirement
				setTimeout(() => {
					toast({
						title: "Complete A2P Registration Required",
						description:
							"Your phone number is inactive until you complete A2P 10DLC registration and it's approved.",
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

	// Get A2P registration status
	const a2pStatus = a2pRegistration?.data?.status || "in_progress";
	const isA2pApproved = a2pStatus === "approved";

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
			<div className="space-y-4 bg-background p-4 rounded-2xl border border-gray-300">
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
											number for you. The number will be inactive until you
											complete A2P 10DLC registration. This ensures compliance
											with telecom regulations.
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
					<>
						<Form {...form}>
							<form
								onSubmit={form.handleSubmit(onSubmit)}
								className="space-y-4"
							>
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

									{!isLoadingA2PRegistration && hasPhoneNumber && (
										<div
											className={`p-4 rounded-lg border ${
												isA2pApproved
													? "bg-green-50 border-green-200"
													: "bg-amber-50 border-amber-200"
											}`}
										>
											<div className="flex items-start gap-2">
												<Info
													className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
														isA2pApproved ? "text-green-600" : "text-amber-600"
													}`}
												/>
												<div className="space-y-2">
													<p
														className={`text-sm font-medium ${
															isA2pApproved
																? "text-green-800"
																: "text-amber-800"
														}`}
													>
														A2P 10DLC Registration Status:{" "}
														<span className="font-bold capitalize">
															{a2pStatus}
														</span>
													</p>
													<p className="text-sm text-muted-foreground">
														{isA2pApproved
															? "Your A2P registration is approved. You can now activate your phone number."
															: "Your phone number is inactive until your A2P 10DLC registration is approved."}
													</p>
													{!isA2pApproved && (
														<Button
															variant="outline"
															size="sm"
															onClick={navigateToA2PRegistration}
															className="mt-2"
															type="button"
														>
															Complete Registration
														</Button>
													)}
												</div>
											</div>
										</div>
									)}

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
														disabled={!isA2pApproved}
													/>
												</FormControl>
											</FormItem>
										)}
									/>
								</div>

								<div className="flex justify-end items-center">
									<Button
										type="submit"
										className="w-[200px]"
										loading={isSaving}
										disabled={!isA2pApproved && form.watch("isActive")}
									>
										Save Settings
									</Button>
								</div>
							</form>
						</Form>
					</>
				)}
			</div>
		</>
	);
}
