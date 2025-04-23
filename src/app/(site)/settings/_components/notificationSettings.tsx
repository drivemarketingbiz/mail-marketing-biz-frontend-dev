"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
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
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, MessageSquare, Phone, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
	parsePhoneNumberFromString,
	AsYouType,
	isValidPhoneNumber,
} from "libphonenumber-js";

const notificationSchema = z.object({
	phoneNumber: z
		.string()
		.optional()
		.refine((val) => !val || isValidPhoneNumber(val), {
			message:
				"Please enter a valid phone number with country code (e.g. +1 555 123 4567)",
		}),
	receiveLeadSmsNotifications: z.boolean().default(true),
});

export default function NotificationSettings() {
	const { toast } = useToast();
	const [phoneNumberRequired, setPhoneNumberRequired] = useState(false);
	const [formattedPhoneNumber, setFormattedPhoneNumber] = useState("");

	const {
		data: userData,
		refetch,
		isLoading: isLoadingUser,
	} = useApiQuery<Response<User>>(["user"], "/users/me");

	const form = useForm<z.infer<typeof notificationSchema>>({
		resolver: zodResolver(notificationSchema),
		defaultValues: {
			receiveLeadSmsNotifications:
				userData?.data?.receiveLeadSmsNotifications ?? true,
		},
	});

	// Watch for changes to the receiveLeadSmsNotifications field
	const receiveNotifications = form.watch("receiveLeadSmsNotifications");
	const phoneNumber = form.watch("phoneNumber");

	// Update the phoneNumberRequired state when receiveNotifications changes
	useEffect(() => {
		setPhoneNumberRequired(receiveNotifications && !phoneNumber);
	}, [receiveNotifications, phoneNumber]);

	useEffect(() => {
		if (userData?.data) {
			// If user has no phone number, ensure notifications are off
			const hasPhoneNumber = !!userData.data.phoneNumber;
			const shouldReceiveNotifications = hasPhoneNumber
				? userData.data.receiveLeadSmsNotifications ?? true
				: false;

			form.reset({
				phoneNumber: userData.data.phoneNumber || "",
				receiveLeadSmsNotifications: shouldReceiveNotifications,
			});

			// Format the initial phone number if it exists
			if (userData.data.phoneNumber) {
				setFormattedPhoneNumber(userData.data.phoneNumber);
			}
		}
	}, [userData, form]);

	const { mutate: saveNotificationSettings, isPending: isSaving } =
		useApiMutation<any, z.infer<typeof notificationSchema>>(
			"/users/notification-settings",
			"POST",
			{
				onSuccess: () => {
					toast({
						title: "Settings saved",
						description:
							"Your notification settings have been saved successfully.",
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
			}
		);

	const onSubmit = (values: z.infer<typeof notificationSchema>) => {
		// If notifications are enabled but no phone number is provided, show an error
		if (values.receiveLeadSmsNotifications && !values.phoneNumber) {
			form.setError("phoneNumber", {
				type: "manual",
				message: "Phone number is required to receive SMS notifications",
			});
			return;
		}

		// Get the validated and formatted phone number if available
		const phoneNumberValue = values.phoneNumber
			? parsePhoneNumberFromString(values.phoneNumber)?.format("E.164") ||
			  values.phoneNumber
			: "";

		// If there's no phone number, ensure notifications are turned off
		const updatedValues = {
			...values,
			phoneNumber: phoneNumberValue,
			receiveLeadSmsNotifications: phoneNumberValue
				? values.receiveLeadSmsNotifications
				: false,
		};

		saveNotificationSettings({ params: {}, body: updatedValues });
	};

	// Handle phone number input changes with live formatting
	const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value;

		// Format the phone number as the user types
		const asYouType = new AsYouType();
		const formatted = asYouType.input(value);
		setFormattedPhoneNumber(formatted);

		// Save the formatted value to the form
		form.setValue("phoneNumber", formatted, {
			shouldValidate: true,
			shouldDirty: true,
		});
	};

	// Show loading state while fetching data
	if (isLoadingUser) {
		return (
			<div className="w-full space-y-4">
				<Skeleton className="h-32 w-full" />
			</div>
		);
	}

	return (
		<>
			<div className="mb-8">
				<Card>
					<CardHeader className="pb-3">
						<div className="flex items-center gap-2">
							<div className="bg-primary/10 p-2 rounded-full">
								<Bell className="h-5 w-5 text-primary" />
							</div>
							<CardTitle>Notification Preferences</CardTitle>
						</div>
						<CardDescription className="pt-2">
							Manage how and when you receive notifications
						</CardDescription>
					</CardHeader>
					<CardContent>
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
												<div className="flex items-center gap-2">
													<Phone className="h-4 w-4 text-muted-foreground" />
													<FormLabel className="text-base">
														Phone Number
													</FormLabel>
												</div>
												<FormDescription>
													Your phone number for receiving SMS notifications
													(include country code, e.g. +1)
												</FormDescription>
												<FormControl>
													<Input
														placeholder="+1 (555) 123-4567"
														value={formattedPhoneNumber}
														onChange={handlePhoneNumberChange}
														className={
															phoneNumberRequired ? "border-red-500" : ""
														}
													/>
												</FormControl>
												<FormMessage />
												{phoneNumberRequired && (
													<Alert variant="destructive" className="mt-2">
														<AlertCircle className="h-4 w-4" />
														<AlertTitle>Phone number required</AlertTitle>
														<AlertDescription>
															You must provide a phone number to receive SMS
															notifications
														</AlertDescription>
													</Alert>
												)}
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="receiveLeadSmsNotifications"
										render={({ field }) => (
											<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
												<div className="space-y-0.5">
													<div className="flex items-center gap-2">
														<MessageSquare className="h-4 w-4 text-muted-foreground" />
														<FormLabel className="text-base">
															Lead SMS Notifications
														</FormLabel>
													</div>
													<FormDescription>
														Receive SMS notifications when you get a new lead.
														Message: "You got a new lead! Respond to them here:
														[SSO Link]"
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
									<Button
										type="submit"
										className="w-[200px]"
										loading={isSaving}
									>
										Save Settings
									</Button>
								</div>
							</form>
						</Form>
					</CardContent>
				</Card>
			</div>
		</>
	);
}
