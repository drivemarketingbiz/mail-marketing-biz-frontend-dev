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
import A2PRegistrationForm from "./a2pRegistration";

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

	const handleA2PRegistrationComplete = () => {
		refetch();
	};

	// Check if user has a phone number, regardless of active status
	const hasPhoneNumber = !!twilioSettings?.data?.phoneNumber;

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
			<div className="space-y-4">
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
					<Alert>
						<Phone className="h-4 w-4" />
						<AlertTitle>No Phone Number</AlertTitle>
						<AlertDescription>
							You need to generate a phone number to send SMS messages.
						</AlertDescription>
						<Button
							className="mt-2"
							onClick={handleGeneratePhoneNumber}
							loading={isGenerating}
						>
							Generate Phone Number
						</Button>
					</Alert>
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

							<div className="flex justify-end">
								<Button type="submit" className="w-[200px]" loading={isSaving}>
									Save Settings
								</Button>
							</div>
						</form>
					</Form>
				)}
			</div>

			{/* A2P 10DLC Registration Form */}
			{hasPhoneNumber && (
				<div className="mt-8">
					<h3 className="text-lg font-medium mb-4">A2P 10DLC Registration</h3>
					<A2PRegistrationForm
						phoneNumber={twilioSettings?.data?.phoneNumber || ""}
						a2pRegistration={twilioSettings?.data?.a2pRegistration}
						onRegistrationComplete={handleA2PRegistrationComplete}
					/>
				</div>
			)}
		</>
	);
}
