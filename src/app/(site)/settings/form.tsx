"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@/lib/getCurrentUser";
import { Response } from "@/interfaces/response";
import { useEffect, useMemo, useState } from "react";
import { SaveIcon, Check, ChevronsUpDown, Search } from "lucide-react";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { SettingsActionGuard } from "@/components/settingsActionGuard";

const settingsFormSchema = z.object({
	firstName: z.string().min(2, {
		message: "First Name must be at least 2 characters.",
	}),
	lastName: z.string().min(2, {
		message: "Last Name must be at least 2 characters.",
	}),
	timezone: z.string(),
});

export default function SettingsForm() {
	const { data: userData } = useApiQuery<Response<User>>(["user"], "/users/me");
	const [open, setOpen] = useState(false);

	const timezones = useMemo(() => {
		const timezonesRaw = Intl.supportedValuesOf("timeZone");

		const commonTimezones = [
			"UTC",
			"America/New_York",
			"America/Chicago",
			"America/Denver",
			"America/Los_Angeles",
			"Europe/London",
			"Europe/Paris",
			"Asia/Tokyo",
			"Australia/Sydney",
		];

		const otherTimezones = timezonesRaw
			.filter((tz) => !commonTimezones.includes(tz))
			.sort();

		return {
			commonTimezones,
			otherTimezones,
			all: [...commonTimezones, ...otherTimezones],
		};
	}, []);

	const settingsForm = useForm<z.infer<typeof settingsFormSchema>>({
		resolver: zodResolver(settingsFormSchema),
		defaultValues: {
			firstName: userData?.data?.firstName || "",
			lastName: userData?.data?.lastName || "",
			timezone: userData?.data?.timezone || "UTC",
		},
	});

	const { toast } = useToast();

	const { mutate: updateUser, isPending: updatingUser } = useApiMutation(
		"/users/me",
		"PATCH",
		{
			onSuccess: () => {
				toast({
					title: "Success",
					description: "Details updated successfully",
				});
			},
			onError: (error) => {
				const errorMessage =
					error.response?.data?.meta?.errors?.[0] || "Failed to update user";

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		}
	);

	function onSettingsSubmit(values: z.infer<typeof settingsFormSchema>) {
		updateUser({ params: {}, body: values });
	}

	useEffect(() => {
		settingsForm.reset({
			firstName: userData?.data?.firstName || "",
			lastName: userData?.data?.lastName || "",
			timezone: userData?.data?.timezone || "UTC",
		});
	}, [userData]);

	return (
		<div className="w-full">
			<SettingsActionGuard showAlertMessage>
				<Form {...settingsForm}>
					<form
						onSubmit={settingsForm.handleSubmit(onSettingsSubmit)}
						className="space-y-6"
					>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<FormField
								control={settingsForm.control}
								name="firstName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>First Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter your first name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={settingsForm.control}
								name="lastName"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Last Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter your last name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<FormField
							control={settingsForm.control}
							name="timezone"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Timezone</FormLabel>
									<Popover open={open} onOpenChange={setOpen}>
										<PopoverTrigger asChild>
											<FormControl>
												<Button
													variant="outline"
													role="combobox"
													aria-expanded={open}
													className={cn(
														"w-full justify-between rounded-md",
														!field.value && "text-muted-foreground"
													)}
												>
													{field.value
														? field.value.replace(/_/g, " ")
														: "Select timezone"}
													<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
												</Button>
											</FormControl>
										</PopoverTrigger>
										<PopoverContent className="w-full p-0" align="start">
											<Command>
												<CommandInput
													placeholder="Search timezones..."
													className="h-9"
												/>
												<CommandEmpty>No timezone found.</CommandEmpty>
												<CommandList className="max-h-[300px]">
													<CommandGroup heading="Common Timezones">
														{timezones.commonTimezones.map((timezone) => (
															<CommandItem
																key={timezone}
																value={timezone}
																onSelect={() => {
																	settingsForm.setValue("timezone", timezone);
																	setOpen(false);
																}}
															>
																<Check
																	className={cn(
																		"mr-2 h-4 w-4",
																		field.value === timezone
																			? "opacity-100"
																			: "opacity-0"
																	)}
																/>
																{timezone.replace(/_/g, " ")}
															</CommandItem>
														))}
													</CommandGroup>
													<CommandGroup heading="All Timezones">
														{timezones.otherTimezones.map((timezone) => (
															<CommandItem
																key={timezone}
																value={timezone}
																onSelect={() => {
																	settingsForm.setValue("timezone", timezone);
																	setOpen(false);
																}}
															>
																<Check
																	className={cn(
																		"mr-2 h-4 w-4",
																		field.value === timezone
																			? "opacity-100"
																			: "opacity-0"
																	)}
																/>
																{timezone.replace(/_/g, " ")}
															</CommandItem>
														))}
													</CommandGroup>
												</CommandList>
											</Command>
										</PopoverContent>
									</Popover>
									<FormDescription>
										This timezone will be used for all calendar scheduling and
										events. Setting your correct timezone ensures that your
										calendar events will be properly synchronized and displayed
										to users in their local time.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-end">
							<Button type="submit" disabled={updatingUser}>
								<SaveIcon className="mr-2 h-4 w-4" />
								Save Changes
							</Button>
						</div>
					</form>
				</Form>
			</SettingsActionGuard>
		</div>
	);
}
