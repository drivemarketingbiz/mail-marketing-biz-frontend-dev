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
import { MessageSquareText, KeyRound, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";

const twilioSchema = z.object({
	accountSid: z.string().min(1, "Account SID is required"),
	authToken: z.string().min(1, "Auth Token is required"),
	phoneNumber: z.string().min(1, "Phone Number is required"),
	isActive: z.boolean().default(true),
});

export default function TwilioSettings() {
	const { toast } = useToast();

	const { data: twilioSettings, refetch } = useApiQuery<
		Response<TwilioCredentials>
	>(["twilio-settings"], "/settings/twilio");

	const form = useForm<z.infer<typeof twilioSchema>>({
		resolver: zodResolver(twilioSchema),
		defaultValues: {
			accountSid: twilioSettings?.data?.accountSid || "",
			authToken: twilioSettings?.data?.authToken || "",
			phoneNumber: twilioSettings?.data?.phoneNumber || "",
			isActive: twilioSettings?.data?.isActive ?? true,
		},
	});

	useEffect(() => {
		form.reset({
			accountSid: twilioSettings?.data?.phoneNumber ? "**************" : "",
			authToken: twilioSettings?.data?.phoneNumber ? "**************" : "",
			phoneNumber: twilioSettings?.data?.phoneNumber || "",
			isActive: twilioSettings?.data?.isActive ?? true,
		});
	}, [twilioSettings]);

	const { mutate: saveTwilioSettings, isPending } = useApiMutation<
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

	const onSubmit = (values: z.infer<typeof twilioSchema>) => {
		saveTwilioSettings({ params: {}, body: values });
	};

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
						<Badge
							variant={twilioSettings?.data?.isActive ? "default" : "secondary"}
						>
							{twilioSettings?.data?.isActive ? "Active" : "Inactive"}
						</Badge>
					</div>
				</div>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<div className="grid gap-6">
							<FormField
								control={form.control}
								name="accountSid"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="flex items-center gap-2">
											<KeyRound className="h-4 w-4" />
											Account SID
										</FormLabel>
										<FormControl>
											<Input
												placeholder="Enter your Twilio Account SID"
												{...field}
												className="font-mono"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="authToken"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="flex items-center gap-2">
											<KeyRound className="h-4 w-4" />
											Auth Token
										</FormLabel>
										<FormControl>
											<Input
												type="password"
												placeholder="Enter your Twilio Auth Token"
												{...field}
												className="font-mono"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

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
												placeholder="Enter your Twilio Phone Number"
												{...field}
											/>
										</FormControl>
										<FormDescription>
											Include country code (e.g., +1234567890)
										</FormDescription>
										<FormMessage />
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
												Enable or disable SMS functionality using Twilio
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
							<Button type="submit" className="w-[200px]" loading={isPending}>
								Save Settings
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
