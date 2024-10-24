"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EyeOpenIcon, EyeClosedIcon } from "@radix-ui/react-icons";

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
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useApiMutation } from "@/hooks/useApi";
import { ClipLoader } from "react-spinners";
import { useToast } from "@/components/ui/use-toast";

const settingsFormSchema = z.object({
	displayName: z.string().min(2, {
		message: "Display Name must be at least 2 characters.",
	}),
	phoneNumber: z.string().min(10, {
		message: "Phone Number must be at least 10 characters.",
	}),
});

const passwordFormSchema = z
	.object({
		oldPassword: z
			.string()
			.min(6, "Old password must be at least 6 characters"),
		newPassword: z
			.string()
			.min(6, "New password must be at least 6 characters"),
		confirmPassword: z
			.string()
			.min(6, "Confirm password must be at least 6 characters"),
	})
	.refine((data) => data.newPassword === data.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"],
	});

export default function SettingsForm() {
	const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
	const [showOldPassword, setShowOldPassword] = useState(false);
	const [showNewPassword, setShowNewPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	const user = {
		id: "123",
		fullName: "Moosemail",
		whatsappNumber: "+92 xxxxxxxxxxx",
		password: "123456",
	};

	const settingsForm = useForm<z.infer<typeof settingsFormSchema>>({
		resolver: zodResolver(settingsFormSchema),
		defaultValues: {
			displayName: user?.fullName || "Moosemail User",
			phoneNumber: user?.whatsappNumber || "",
		},
	});

	const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
		resolver: zodResolver(passwordFormSchema),
		defaultValues: {
			oldPassword: "",
			newPassword: "",
			confirmPassword: "",
		},
	});

	const { toast } = useToast();

	const { mutate: changePassword, isPending: changingPassword } =
		useApiMutation("/users/change-password", "PATCH", {
			onSuccess: () => {
				toast({
					title: "Success",
					description: "Password changed successfully",
				});

				setIsPasswordDialogOpen(false);

				passwordForm.reset();
			},
			onError: (error) => {
				const errorMessage =
					error.response?.data?.meta?.errors?.[0] ||
					"Failed to change password";

				toast({
					title: "Error",
					description: errorMessage,
					variant: "destructive",
				});
			},
		});

	const { mutate: updateUser, isPending: updatingUser } = useApiMutation(
		`/users/${user?.id}`,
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

	function onSettingsSubmit(values: z.infer<typeof settingsFormSchema>) {}

	function onPasswordSubmit(values: z.infer<typeof passwordFormSchema>) {}

	return (
		<div className="space-y-8 w-full mt-4">
			<Form {...settingsForm}>
				<form
					onSubmit={settingsForm.handleSubmit(onSettingsSubmit)}
					className="space-y-8"
				>
					<FormField
						control={settingsForm.control}
						name="displayName"
						render={({ field }) => (
							<FormItem className="w-full grid grid-cols-2 gap-4">
								<div className="w-full flex justify-center flex-col">
									<FormLabel>Display Name</FormLabel>
								</div>
								<div className="w-full">
									<FormControl>
										<Input placeholder="Skylocker AI" {...field} />
									</FormControl>
									<FormMessage />
								</div>
							</FormItem>
						)}
					/>
					<FormField
						control={settingsForm.control}
						name="phoneNumber"
						render={({ field }) => (
							<FormItem className="w-full grid grid-cols-2 gap-4">
								<div className="w-full">
									<FormLabel>Phone Number</FormLabel>
									<FormDescription>
										This is your registered phone number.
									</FormDescription>
								</div>
								<div className="w-full">
									<FormControl>
										<Input placeholder="+92 xxxxxxxxxxx" {...field} disabled />
									</FormControl>
									<FormMessage />
								</div>
							</FormItem>
						)}
					/>
					<div className="w-full flex items-center justify-end">
						<Button
							type="submit"
							variant="outline"
							className="flex items-center justify-center gap-2"
							disabled={updatingUser}
						>
							Update Profile
							{updatingUser && <ClipLoader size={13} color="#000" />}
						</Button>
					</div>
				</form>
			</Form>

			<div className="w-full flex items-center justify-between gap-4">
				<div className="w-full">
					<Label>Password</Label>
					<p>Please set a password for next time you login.</p>
				</div>
				<Dialog
					open={isPasswordDialogOpen}
					onOpenChange={setIsPasswordDialogOpen}
				>
					<DialogTrigger asChild>
						<Button size="sm">Change Password</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Change Password</DialogTitle>
						</DialogHeader>
						<DialogDescription>
							Please set a password for next time you login.
						</DialogDescription>
						<Form {...passwordForm}>
							<form
								onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
								className="space-y-4"
							>
								<FormField
									control={passwordForm.control}
									name="oldPassword"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Input
														type={showOldPassword ? "text" : "password"}
														placeholder="Enter your old password"
														{...field}
													/>
													<button
														type="button"
														className="absolute inset-y-0 right-0 pr-3 flex items-center"
														onClick={() => setShowOldPassword(!showOldPassword)}
													>
														{showOldPassword ? <EyeClosedIcon className="h-5 w-5" /> : <EyeOpenIcon className="h-5 w-5" />}
													</button>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={passwordForm.control}
									name="newPassword"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Input
														type={showNewPassword ? "text" : "password"}
														placeholder="Enter your new password"
														{...field}
													/>
													<button
														type="button"
														className="absolute inset-y-0 right-0 pr-3 flex items-center"
														onClick={() => setShowNewPassword(!showNewPassword)}
													>
														{showNewPassword ? <EyeClosedIcon className="h-5 w-5" /> : <EyeOpenIcon className="h-5 w-5" />}
													</button>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={passwordForm.control}
									name="confirmPassword"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<div className="relative">
													<Input
														type={showConfirmPassword ? "text" : "password"}
														placeholder="Confirm your new password"
														{...field}
													/>
													<button
														type="button"
														className="absolute inset-y-0 right-0 pr-3 flex items-center"
														onClick={() =>
															setShowConfirmPassword(!showConfirmPassword)
														}
													>
														{showConfirmPassword ? <EyeClosedIcon className="h-5 w-5" /> : <EyeOpenIcon className="h-5 w-5" />}
													</button>
												</div>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<Button
									type="submit"
									className="w-full flex items-center justify-center gap-2"
									disabled={changingPassword}
								>
									Change Password
									{changingPassword && <ClipLoader size={13} color="#fff" />}
								</Button>
							</form>
						</Form>
					</DialogContent>
				</Dialog>
			</div>
		</div>
	);
}
