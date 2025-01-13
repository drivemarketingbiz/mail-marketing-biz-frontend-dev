"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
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
import { Textarea } from "@/components/ui/textarea";
import { useApiMutation, useApiQuery, useApiRefetch } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Email } from "@/interfaces/email";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const warmupFormSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	emailConnectionId: z.string().uuid("Please select an email connection"),
	fromEmail: z.string().email("Invalid email address"),
	startingVolume: z.number().min(1).max(20).default(5),
	targetVolume: z.number().min(10).max(200).default(50),
	increasePercentage: z.number().min(5).max(30).default(10),
	subjectTemplates: z.array(z.string()).optional(),
	bodyTemplates: z.array(z.string()).optional(),
	customSignature: z.string().optional(),
});

interface WarmupConfigSheetProps {
	isOpen: boolean;
	onClose: () => void;
}

export default function WarmupConfigSheet({
	isOpen,
	onClose,
}: WarmupConfigSheetProps) {
	const form = useForm<z.infer<typeof warmupFormSchema>>({
		resolver: zodResolver(warmupFormSchema),
		defaultValues: {
			name: "",
			emailConnectionId: "",
			fromEmail: "",
			startingVolume: 2,
			targetVolume: 20,
			increasePercentage: 10,
		},
	});

	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const refetch = useApiRefetch();

	const { data: emailConnections } = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	const { mutate: createWarmup, isPending } = useApiMutation(
		"/warmup",
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Warmup configuration created",
					description: "Your email warmup has been scheduled successfully.",
				});
				onClose();
				form.reset();
				refetch(["warmup-configs"]);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	function onSubmit(values: z.infer<typeof warmupFormSchema>) {
		createWarmup({ params: {}, body: values });
	}

	return (
		<Sheet open={isOpen} onOpenChange={onClose}>
			<SheetContent className="sm:max-w-[600px] overflow-y-auto">
				<SheetHeader className="mb-6">
					<SheetTitle>Create Warmup Configuration</SheetTitle>
				</SheetHeader>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Configuration Name</FormLabel>
									<FormControl>
										<Input placeholder="Enter configuration name" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="fromEmail"
								render={({ field }) => (
									<FormItem className="col-span-2">
										<FormLabel>Select Sender Email</FormLabel>
										<FormControl>
											{emailConnections?.data &&
											emailConnections.data.length > 0 ? (
												<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
													{emailConnections.data
														.filter((connection) => connection.isDomainVerified)
														.map((connection) => (
															<div
																key={connection.id}
																onClick={() => {
																	field.onChange(connection.senderEmail);
																	// Set the emailConnectionId when email is selected
																	form.setValue(
																		"emailConnectionId",
																		connection.id
																	);
																}}
																className={cn(
																	"relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200",
																	"hover:shadow-md hover:border-primary/50",
																	"group flex flex-col gap-2",
																	field.value === connection.senderEmail
																		? "border-primary bg-primary/5"
																		: "border-gray-200"
																)}
															>
																<div
																	className={cn(
																		"absolute top-4 right-4 h-5 w-5 rounded-full border-2",
																		"flex items-center justify-center transition-colors duration-200",
																		field.value === connection.senderEmail
																			? "border-primary bg-primary"
																			: "border-muted-foreground"
																	)}
																>
																	{field.value === connection.senderEmail && (
																		<CheckIcon className="h-3 w-3 text-white" />
																	)}
																</div>

																<div className="space-y-1">
																	<p className="font-medium">
																		{connection.senderEmail}
																	</p>
																	<p className="text-sm text-muted-foreground">
																		{connection.domainName}
																	</p>
																</div>

																{connection.isDefault && (
																	<Badge variant="secondary" className="w-fit">
																		Default
																	</Badge>
																)}
															</div>
														))}
												</div>
											) : (
												<div className="space-y-2">
													<div className="p-4 rounded-lg border-2 border-dashed border-gray-200 text-center">
														<p className="text-sm text-muted-foreground">
															No verified email connections available
														</p>
													</div>
													<Link
														href="/connect-email"
														className="text-sm text-primary hover:underline flex items-center gap-2"
													>
														Connect an email server first
														<ArrowRightIcon className="h-4 w-4" />
													</Link>
												</div>
											)}
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<div className="grid grid-cols-3 gap-4">
							<FormField
								control={form.control}
								name="startingVolume"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Starting Volume</FormLabel>
										<FormControl>
											<Input
												type="number"
												min={1}
												max={20}
												{...field}
												onChange={(e) =>
													field.onChange(parseInt(e.target.value, 10))
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="targetVolume"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Target Volume</FormLabel>
										<FormControl>
											<Input
												type="number"
												min={10}
												max={200}
												{...field}
												onChange={(e) =>
													field.onChange(parseInt(e.target.value, 10))
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="increasePercentage"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Daily Increase %</FormLabel>
										<FormControl>
											<Input
												type="number"
												min={5}
												max={30}
												{...field}
												onChange={(e) =>
													field.onChange(parseInt(e.target.value, 10))
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<FormField
							control={form.control}
							name="customSignature"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email Signature (Optional)</FormLabel>
									<FormControl>
										<Textarea
											placeholder="Enter your email signature"
											className="min-h-[100px]"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-end space-x-4">
							<Button variant="outline" onClick={onClose}>
								Cancel
							</Button>
							<Button type="submit" loading={isPending}>
								Start Warming Up
							</Button>
						</div>
					</form>
				</Form>
			</SheetContent>
		</Sheet>
	);
}
