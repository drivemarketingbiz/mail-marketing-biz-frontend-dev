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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";

const emailProviders = ["smtp", "gmail", "outlook", "custom"] as const;

const connectEmailSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	provider: z.enum(emailProviders),
	host: z.string().min(1, "Host is required"),
	port: z.coerce.number().min(1, "Port is required"),
	username: z.string().min(1, "Username is required"),
	password: z.string().min(1, "Password is required"),
	domainName: z.string().min(1, "Domain name is required"),
	allowedEmails: z.string().optional(),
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

	const { mutate: connectEmail, isPending } = useApiMutation(
		"/email-connections",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Success",
					description: "Email server connected successfully",
				});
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
			allowedEmails: values.allowedEmails
				? values.allowedEmails.split(",").map((email) => email.trim())
				: undefined,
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
							name="provider"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Provider</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select provider" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{emailProviders.map((provider) => (
												<SelectItem key={provider} value={provider}>
													{provider}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="host"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Host</FormLabel>
										<FormControl>
											<Input placeholder="smtp.example.com" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="port"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Port</FormLabel>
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
								name="username"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Username</FormLabel>
										<FormControl>
											<Input placeholder="username" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="password"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Password</FormLabel>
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
							name="allowedEmails"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Allowed Emails (comma-separated)</FormLabel>
									<FormControl>
										<Input
											placeholder="email1@example.com, email2@example.com"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex items-center justify-start gap-4">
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
