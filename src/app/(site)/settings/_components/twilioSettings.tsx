"use client";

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
import { MessageSquareText, KeyRound, Phone, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

const twilioSchema = z.object({
	phoneNumber: z.string().optional(),
	isActive: z.boolean().default(true),
});

export default function TwilioSettings() {
	const { toast } = useToast();
	const [showManualSetup, setShowManualSetup] = useState(false);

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

	// Check if user has a phone number, regardless of active status
	const hasPhoneNumber = !!twilioSettings?.data?.phoneNumber;

	// Show loading state while fetching data
	if (isLoadingSettings) {
		return (
			<Card className="w-full">
				<CardHeader>
					<div className="flex items-center justify-between">
						<div className="space-y-1">
							<Skeleton className="h-8 w-48" />
							<Skeleton className="h-4 w-64" />
						</div>
					</div>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						<Skeleton className="h-24 w-full" />
						<div className="flex justify-center">
							<Skeleton className="h-10 w-[250px]" />
						</div>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="w-full">
			<CardHeader>
				<div className="flex items-center justify-between">
					<div className="space-y-1">
						<CardTitle className="text-2xl">SMS Settings</CardTitle>
						<CardDescription>
							Configure your Twilio credentials for SMS capabilities
						</CardDescription>
					</div>
					<div className="flex items-center gap-2">
						{hasPhoneNumber && (
							<Badge
								variant={
									twilioSettings?.data?.isActive ? "default" : "secondary"
								}
							>
								{twilioSettings?.data?.isActive ? "Active" : "Inactive"}
							</Badge>
						)}
					</div>
				</div>
			</CardHeader>
			<CardContent>
				{!hasPhoneNumber ? (
					<div className="space-y-6">
						<Alert>
							<AlertTitle>No phone number configured</AlertTitle>
							<AlertDescription>
								You need a Twilio phone number to send and receive SMS messages.
								Click the button below to automatically generate a phone number.
								Note: Each account is limited to one phone number.
							</AlertDescription>
						</Alert>
						<div className="flex justify-center">
							<Button
								onClick={handleGeneratePhoneNumber}
								className="w-[250px]"
								loading={isGenerating}
								disabled={isGenerating}
							>
								<Plus className="mr-2 h-4 w-4" />
								Generate Phone Number
							</Button>
						</div>
						<div className="text-center mt-2">
							<Button
								variant="link"
								onClick={() => setShowManualSetup(!showManualSetup)}
							>
								{showManualSetup ? "Hide manual setup" : "Manual setup"}
							</Button>
						</div>
						{showManualSetup && (
							<div className="mt-4 p-4 border rounded-md">
								<h3 className="text-lg font-medium mb-4">
									Manual Twilio Setup
								</h3>
								<p className="text-sm text-muted-foreground mb-4">
									If you already have a Twilio account, you can manually enter
									your credentials below.
								</p>
								<form
									onSubmit={(e) => {
										e.preventDefault();
										const formData = new FormData(e.currentTarget);
										const accountSid = formData.get("accountSid") as string;
										const authToken = formData.get("authToken") as string;
										const phoneNumber = formData.get(
											"manualPhoneNumber"
										) as string;

										if (!accountSid || !authToken || !phoneNumber) {
											toast({
												variant: "destructive",
												title: "Missing fields",
												description: "Please fill in all required fields",
											});
											return;
										}

										// Use any type to bypass the type checking for this specific case
										// since we're adding fields that aren't in the schema
										saveTwilioSettings({
											params: {},
											body: {
												accountSid,
												authToken,
												phoneNumber,
												isActive: true,
											} as any,
										});
									}}
									className="space-y-4"
								>
									<div className="space-y-2">
										<label className="text-sm font-medium" htmlFor="accountSid">
											Account SID
										</label>
										<Input
											id="accountSid"
											name="accountSid"
											placeholder="Enter your Twilio Account SID"
											className="font-mono"
										/>
									</div>
									<div className="space-y-2">
										<label className="text-sm font-medium" htmlFor="authToken">
											Auth Token
										</label>
										<Input
											id="authToken"
											name="authToken"
											type="password"
											placeholder="Enter your Twilio Auth Token"
											className="font-mono"
										/>
									</div>
									<div className="space-y-2">
										<label
											className="text-sm font-medium"
											htmlFor="manualPhoneNumber"
										>
											Phone Number
										</label>
										<Input
											id="manualPhoneNumber"
											name="manualPhoneNumber"
											placeholder="Enter your Twilio Phone Number (e.g., +1234567890)"
										/>
										<p className="text-xs text-muted-foreground">
											Include country code (e.g., +1234567890)
										</p>
									</div>
									<Button type="submit" className="w-full" loading={isSaving}>
										Save Manual Settings
									</Button>
								</form>
							</div>
						)}
					</div>
				) : (
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
							<div className="grid gap-6">
								<FormField
									control={form.control}
									name="phoneNumber"
									render={({ field }) => (
										<FormItem>
											<FormLabel className="flex items-center gap-2">
												<Phone className="h-4 w-4" />
												Phone Number
											</FormLabel>
											<FormControl>
												<Input
													placeholder="Your Twilio Phone Number"
													{...field}
													disabled
												/>
											</FormControl>
											<FormDescription>
												This is your assigned Twilio phone number for sending
												and receiving SMS. Each account is limited to one phone
												number.
											</FormDescription>
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="isActive"
									render={({ field }) => (
										<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
											<div className="space-y-0.5">
												<div className="flex items-center gap-2">
													<MessageSquareText className="h-4 w-4" />
													<FormLabel className="text-base">
														Enable SMS Capabilities
													</FormLabel>
												</div>
												<FormDescription>
													Enable or disable SMS functionality using Twilio. When
													disabled, SMS features will be unavailable.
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

							<div className="flex justify-end">
								<Button type="submit" className="w-[200px]" loading={isSaving}>
									Save Settings
								</Button>
							</div>
						</form>
					</Form>
				)}
			</CardContent>
		</Card>
	);
}
