"use client";

import React, { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useApiMutation, useApiRefetch } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Card } from "@/components/ui/card";
import { FaGoogle } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { HelpCircle } from "lucide-react";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { emailProviders, getProviderFromEmail } from "@/utils/emailProviders";
import EmailCredentialsHelpDialog from "@/components/email-credentials-help-dialog";

const connectEmailSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	smtpHost: z.string().min(1, "SMTP Host is required"),
	smtpPort: z.coerce.number().min(1, "SMTP Port is required"),
	smtpUsername: z.string().min(1, "SMTP Username is required"),
	smtpPassword: z.string().min(1, "SMTP Password is required"),
	imapHost: z.string().min(1, "IMAP Host is required"),
	imapPort: z.coerce.number().min(1, "IMAP Port is required"),
	imapUsername: z.string().min(1, "IMAP Username is required"),
	imapPassword: z.string().min(1, "IMAP Password is required"),
	senderEmail: z.string().email("Invalid email address"),
	secure: z.boolean().default(true),
	isDefault: z.boolean().default(false),
});

const connectGoogleSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	email: z.string().email("Invalid email address"),
	appPassword: z.string().min(1, "App password is required"),
});

interface ConnectEmailDialogProps {
	isOpen: boolean;
	onClose: () => void;
}

type ConnectionMethod = "google" | "smtp" | null;

const GoogleInstructions = () => (
	<div className="space-y-6 mb-8">
		<div className="space-y-2">
			<h3 className="font-medium">Step 1: Enable Google Account</h3>
			<ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
				<li>Log in to the specific email account.</li>
				<li>Click on settings on the top right corner</li>
				<li>Then go to the Forwarding and POP/IMAP settings and Enable IMAP</li>
			</ol>
		</div>

		<div className="space-y-2">
			<h3 className="font-medium">Step 2: Generate App Password</h3>
			<ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
				<li>
					Turn on{" "}
					<a
						href="https://myaccount.google.com/security"
						target="_blank"
						rel="noopener noreferrer"
						className="text-sm text-primary hover:underline inline-flex items-center gap-1"
					>
						Two-Step Verification
					</a>
				</li>
				<li>
					Generate an{" "}
					<a
						href="https://myaccount.google.com/apppasswords"
						target="_blank"
						rel="noopener noreferrer"
						className="text-sm text-primary hover:underline inline-flex items-center gap-1"
					>
						App Password
					</a>
				</li>
				<li>
					Select "Other" as app and device. Then copy App Password for use in
					next step
				</li>
			</ol>
		</div>
	</div>
);

export default function ConnectEmailDialog({
	isOpen,
	onClose,
}: ConnectEmailDialogProps) {
	const [connectionMethod, setConnectionMethod] =
		useState<ConnectionMethod>(null);
	const [selectedProvider, setSelectedProvider] = useState<string>("");
	const [isHelpDialogOpen, setIsHelpDialogOpen] = useState(false);

	const form = useForm<z.infer<typeof connectEmailSchema>>({
		resolver: zodResolver(connectEmailSchema),
		defaultValues: {
			secure: true,
			isDefault: false,
		},
	});

	const googleForm = useForm<z.infer<typeof connectGoogleSchema>>({
		resolver: zodResolver(connectGoogleSchema),
	});

	const { toast } = useToast();

	const showErrorToast = useErrorToast();

	const refetchAPI = useApiRefetch();

	const { mutate: connectEmail, isPending } = useApiMutation(
		"/email-connections",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Success",
					description: "Email server connected successfully",
				});
				refetchAPI(["email-connections"]);
				onClose();
				form.reset();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const { mutate: connectGoogleEmail, isPending: isGooglePending } =
		useApiMutation("/email-connections/google", "POST", {
			onSuccess: () => {
				toast({
					title: "Success",
					description: "Email server connected successfully",
				});
				refetchAPI(["email-connections"]);
				onClose();
				form.reset();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	function onSubmit(values: z.infer<typeof connectEmailSchema>) {
		const formattedValues = {
			...values,
			senderEmail: values.senderEmail ? values.senderEmail.trim() : undefined,
		};
		connectEmail({ params: {}, body: formattedValues });
	}

	function onGoogleSubmit(values: z.infer<typeof connectGoogleSchema>) {
		connectGoogleEmail({
			params: {},
			body: {
				name: values.name,
				gmailAddress: values.email,
				appPassword: values.appPassword,
			},
		});
	}

	// Auto-fill SMTP settings when provider is selected
	const handleProviderChange = (value: string) => {
		setSelectedProvider(value);

		if (value && emailProviders[value]) {
			const provider = emailProviders[value];

			form.setValue("smtpHost", provider.smtpHost);
			form.setValue("smtpPort", provider.smtpPort);
			form.setValue("imapHost", provider.imapHost);
			form.setValue("imapPort", provider.imapPort);
			form.setValue("secure", provider.secure);

			// Try to auto-fill username fields if sender email is already entered
			const senderEmail = form.getValues("senderEmail");
			if (senderEmail) {
				form.setValue("smtpUsername", senderEmail);
				form.setValue("imapUsername", senderEmail);
			}
		}
	};

	// Auto-detect provider from email and auto-fill when possible
	const handleEmailChange = (email: string) => {
		if (email && email.includes("@")) {
			const provider = getProviderFromEmail(email);

			if (provider) {
				// Find the provider key
				const providerKey = Object.keys(emailProviders).find(
					(key) => emailProviders[key].domainName === provider.domainName
				);

				if (providerKey) {
					setSelectedProvider(providerKey);
					form.setValue("smtpHost", provider.smtpHost);
					form.setValue("smtpPort", provider.smtpPort);
					form.setValue("imapHost", provider.imapHost);
					form.setValue("imapPort", provider.imapPort);
					form.setValue("secure", provider.secure);
					form.setValue("smtpUsername", email);
					form.setValue("imapUsername", email);
				}
			}
		}
	};

	useEffect(() => {
		if (!isOpen) {
			setConnectionMethod(null);
		}
	}, [isOpen]);

	const renderConnectionSelection = () => (
		<div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
			<Card
				className="p-6 cursor-pointer hover:border-primary transition-colors flex flex-col items-center text-center gap-4"
				onClick={() => setConnectionMethod("google")}
			>
				<div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
					<FaGoogle className="w-6 h-6 text-red-500" />
				</div>
				<div>
					<h3 className="font-semibold text-lg mb-2">Connect with Google</h3>
					<p className="text-sm text-muted-foreground">
						Quick setup using your Google Workspace account
					</p>
				</div>
			</Card>

			<Card
				className="p-6 cursor-pointer hover:border-primary transition-colors flex flex-col items-center text-center gap-4"
				onClick={() => setConnectionMethod("smtp")}
			>
				<div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
					<MdEmail className="w-6 h-6 text-blue-500" />
				</div>
				<div>
					<h3 className="font-semibold text-lg mb-2">Manual SMTP/IMAP</h3>
					<p className="text-sm text-muted-foreground">
						Configure using custom SMTP and IMAP settings
					</p>
				</div>
			</Card>
		</div>
	);

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle>Connect Email Server</DialogTitle>
				</DialogHeader>

				{connectionMethod === null ? (
					renderConnectionSelection()
				) : connectionMethod === "smtp" ? (
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Connection Name</FormLabel>
										<FormControl>
											<Input placeholder="My Email Server" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="senderEmail"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Sender Email</FormLabel>
										<FormControl>
											<Input
												placeholder="sender@example.com"
												{...field}
												onChange={(e) => {
													field.onChange(e);
													handleEmailChange(e.target.value);
												}}
											/>
										</FormControl>
										<FormMessage />
										<p className="text-sm text-muted-foreground">
											This email will be used as the sender for this domain
										</p>
									</FormItem>
								)}
							/>

							<div className="space-y-4">
								<div className="flex flex-col items-start gap-4">
									<h3 className="text-lg font-medium">SMTP Configuration</h3>
									<div className="w-full space-y-2">
										<div className="flex items-center gap-2">
											<div className="flex-1 max-w-xs">
												<Select
													value={selectedProvider}
													onValueChange={handleProviderChange}
												>
													<SelectTrigger>
														<SelectValue placeholder="Select email provider" />
													</SelectTrigger>
													<SelectContent>
														{Object.keys(emailProviders).map((key) => (
															<SelectItem key={key} value={key}>
																{emailProviders[key].name}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
											{selectedProvider && (
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={() => setIsHelpDialogOpen(true)}
													className="flex items-center gap-2"
												>
													<HelpCircle className="h-4 w-4" />
													How to get credentials
												</Button>
											)}
										</div>
										<p className="text-xs text-muted-foreground">
											{selectedProvider
												? `Auto-filled settings for ${emailProviders[selectedProvider]?.name}. Need help with passwords?`
												: "Select a provider to auto-fill settings"}
										</p>
									</div>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<FormField
										control={form.control}
										name="smtpHost"
										render={({ field }) => (
											<FormItem>
												<FormLabel>SMTP Host</FormLabel>
												<FormControl>
													<Input placeholder="smtp.example.com" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="smtpPort"
										render={({ field }) => (
											<FormItem>
												<FormLabel>SMTP Port</FormLabel>
												<FormControl>
													<Input type="number" placeholder="587" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<FormField
										control={form.control}
										name="smtpUsername"
										render={({ field }) => (
											<FormItem>
												<FormLabel>SMTP Username</FormLabel>
												<FormControl>
													<Input placeholder="username" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="smtpPassword"
										render={({ field }) => (
											<FormItem>
												<FormLabel>SMTP Password</FormLabel>
												<FormControl>
													<Input
														type="password"
														placeholder="••••••••"
														{...field}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							</div>

							<div className="space-y-4">
								<h3 className="text-lg font-medium">IMAP Configuration</h3>
								<div className="grid grid-cols-2 gap-4">
									<FormField
										control={form.control}
										name="imapHost"
										render={({ field }) => (
											<FormItem>
												<FormLabel>IMAP Host</FormLabel>
												<FormControl>
													<Input placeholder="imap.example.com" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="imapPort"
										render={({ field }) => (
											<FormItem>
												<FormLabel>IMAP Port</FormLabel>
												<FormControl>
													<Input type="number" placeholder="993" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<FormField
										control={form.control}
										name="imapUsername"
										render={({ field }) => (
											<FormItem>
												<FormLabel>IMAP Username</FormLabel>
												<FormControl>
													<Input placeholder="username" {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="imapPassword"
										render={({ field }) => (
											<FormItem>
												<FormLabel>IMAP Password</FormLabel>
												<FormControl>
													<Input
														type="password"
														placeholder="••••••••"
														{...field}
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							</div>

							<div className="flex items-start justify-start gap-4 pt-2">
								<FormField
									control={form.control}
									name="secure"
									render={({ field }) => (
										<FormItem className="flex items-center space-x-2">
											<FormControl>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</FormControl>
											<FormLabel className="!mt-0">
												Use Secure Connection
											</FormLabel>
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="isDefault"
									render={({ field }) => (
										<FormItem className="flex items-center space-x-2">
											<FormControl>
												<Switch
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</FormControl>
											<FormLabel className="!mt-0">Set as Default</FormLabel>
										</FormItem>
									)}
								/>
							</div>

							<div className="flex justify-end space-x-2 mt-6">
								<Button
									variant="outline"
									onClick={() => setConnectionMethod(null)}
								>
									Back
								</Button>
								<Button type="submit" loading={isPending}>
									Connect
								</Button>
							</div>
						</form>
					</Form>
				) : (
					<div className="p-4">
						<GoogleInstructions />

						<Form {...googleForm}>
							<form
								onSubmit={googleForm.handleSubmit(onGoogleSubmit)}
								className="space-y-4"
							>
								<FormField
									control={googleForm.control}
									name="name"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Connection Name</FormLabel>
											<FormControl>
												<Input placeholder="My Google Email" {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={googleForm.control}
									name="email"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Gmail Address</FormLabel>
											<FormControl>
												<Input placeholder="your.email@gmail.com" {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={googleForm.control}
									name="appPassword"
									render={({ field }) => (
										<FormItem>
											<FormLabel className="flex items-center gap-2">
												App Password
												<Button
													type="button"
													variant="ghost"
													size="sm"
													onClick={() => setIsHelpDialogOpen(true)}
													className="h-auto p-1"
												>
													<HelpCircle className="h-4 w-4" />
												</Button>
											</FormLabel>
											<FormControl>
												<Input
													type="password"
													placeholder="16-character app password"
													{...field}
												/>
											</FormControl>
											<FormMessage />
											<p className="text-sm text-muted-foreground">
												Enter the 16-character app password generated from
												Google Account settings
											</p>
										</FormItem>
									)}
								/>

								<div className="flex justify-end space-x-2 mt-6">
									<Button
										variant="outline"
										onClick={() => setConnectionMethod(null)}
									>
										Back
									</Button>
									<Button type="submit" loading={isGooglePending}>
										Connect Gmail
									</Button>
								</div>
							</form>
						</Form>
					</div>
				)}
			</DialogContent>

			{/* Email Credentials Help Dialog */}
			<EmailCredentialsHelpDialog
				isOpen={isHelpDialogOpen}
				onClose={() => setIsHelpDialogOpen(false)}
				provider={connectionMethod === "google" ? "gmail" : selectedProvider}
				emailAddress={
					connectionMethod === "google"
						? googleForm.getValues("email")
						: form.getValues("senderEmail")
				}
			/>
		</Dialog>
	);
}
