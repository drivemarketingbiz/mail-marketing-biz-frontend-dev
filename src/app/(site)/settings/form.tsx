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
import { ClipLoader } from "react-spinners";
import { useToast } from "@/components/ui/use-toast";
import { User } from "@/lib/getCurrentUser";
import { Response } from "@/interfaces/response";
import { useEffect } from "react";
import { SaveIcon } from "lucide-react";

const settingsFormSchema = z.object({
	firstName: z.string().min(2, {
		message: "First Name must be at least 2 characters.",
	}),
	lastName: z.string().min(2, {
		message: "Last Name must be at least 2 characters.",
	}),
});

export default function SettingsForm() {
	const { data: userData } = useApiQuery<Response<User>>(["user"], "/users/me");

	const settingsForm = useForm<z.infer<typeof settingsFormSchema>>({
		resolver: zodResolver(settingsFormSchema),
		defaultValues: {
			firstName: userData?.data?.firstName || "",
			lastName: userData?.data?.lastName || "",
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
		});
	}, [userData]);

	return (
		<div className="w-full">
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
					<div className="flex items-center justify-end">
						<Button
							type="submit"
							className="flex items-center gap-2"
							disabled={updatingUser}
							loading={updatingUser}
						>
							<SaveIcon className="h-4 w-4" />
							Save Changes
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
}
