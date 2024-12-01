"use client";

import React from "react";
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
	domainName: z.string().min(1, "Domain name is required"),
	senderEmail: z.string().email("Invalid email address"),
	secure: z.boolean().default(true),
	isDefault: z.boolean().default(false),
});

interface ConnectEmailDialogProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function ConnectEmailDialog({
	isOpen,
	onClose,
}: ConnectEmailDialogProps) {
	const form = useForm<z.infer<typeof connectEmailSchema>>({
		resolver: zodResolver(connectEmailSchema),
		defaultValues: {
			secure: true,
			isDefault: false,
		},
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

	function onSubmit(values: z.infer<typeof connectEmailSchema>) {
		const formattedValues = {
			...values,
			senderEmail: values.senderEmail ? values.senderEmail.trim() : undefined,
		};
		connectEmail({ params: {}, body: formattedValues });
	}

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle>Connect Email Server</DialogTitle>
				</DialogHeader>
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
							name="domainName"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Domain Name</FormLabel>
									<FormControl>
										<Input placeholder="example.com" {...field} />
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
										<Input placeholder="sender@example.com" {...field} />
									</FormControl>
									<FormMessage />
									<p className="text-sm text-muted-foreground">
										This email will be used as the sender for this domain
									</p>
								</FormItem>
							)}
						/>

						<div className="space-y-4">
							<h3 className="text-lg font-medium">SMTP Configuration</h3>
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
							<Button variant="outline" onClick={onClose}>
								Cancel
							</Button>
							<Button type="submit" loading={isPending}>
								Connect
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
