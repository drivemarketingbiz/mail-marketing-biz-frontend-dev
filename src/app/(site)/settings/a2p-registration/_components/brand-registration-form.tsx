"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { brandRegistrationSchema, BrandRegistrationFormValues } from "./schema";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ExternalLinkIcon } from "lucide-react";

interface BrandRegistrationFormProps {
	defaultValues?: BrandRegistrationFormValues;
	onSubmit: (data: BrandRegistrationFormValues) => void;
	onBack: () => void;
	isLoading?: boolean;
}

export function BrandRegistrationForm({
	defaultValues,
	onSubmit,
	onBack,
	isLoading = false,
}: BrandRegistrationFormProps) {
	const form = useForm<BrandRegistrationFormValues>({
		resolver: zodResolver(brandRegistrationSchema),
		defaultValues: defaultValues || {
			companyType: "Private",
			brandType: "Low-Volume Standard Brand",
		},
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle>Submit Brand</CardTitle>
				<CardDescription>
					We'll register the brand on your behalf with The Campaign Registry
					(TCR), the third party that handles the process for all carriers. Once
					the Brand and Campaign information is approved, your business will be
					able to send up to 3,000 segments per day.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
						<FormField
							control={form.control}
							name="companyType"
							render={({ field }) => (
								<FormItem className="space-y-3">
									<FormLabel className="text-base font-semibold">
										Company Type
									</FormLabel>
									<FormDescription>
										Non-US nonprofits and governments should register as a
										private or public company.
									</FormDescription>
									<FormControl>
										<RadioGroup
											onValueChange={field.onChange}
											defaultValue={field.value}
											className="flex flex-col space-y-1"
										>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="Private" />
												</FormControl>
												<FormLabel className="font-normal">Private</FormLabel>
											</FormItem>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="Public" />
												</FormControl>
												<FormLabel className="font-normal">Public</FormLabel>
											</FormItem>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="US Non Profit" />
												</FormControl>
												<FormLabel className="font-normal">
													US Non Profit
												</FormLabel>
											</FormItem>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="US Government" />
												</FormControl>
												<FormLabel className="font-normal">
													US Government
												</FormLabel>
											</FormItem>
										</RadioGroup>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="brandType"
							render={({ field }) => (
								<FormItem className="space-y-3">
									<FormLabel className="text-base font-semibold">
										What type of brand do you need?
									</FormLabel>
									<FormControl>
										<RadioGroup
											onValueChange={field.onChange}
											defaultValue={field.value}
											className="flex flex-col space-y-1"
										>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="Low-Volume Standard Brand" />
												</FormControl>
												<div className="space-y-1">
													<FormLabel className="font-normal">
														Low-Volume Standard Brand
													</FormLabel>
													<FormDescription>
														Recommended for customers sending fewer than 6,000
														message segments per day to the US (2,000 message
														segments per day to T-Mobile)
													</FormDescription>
												</div>
											</FormItem>
											<FormItem className="flex items-center space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="Standard" />
												</FormControl>
												<div className="space-y-1">
													<FormLabel className="font-normal">
														Standard
													</FormLabel>
													<FormDescription>
														Recommended for customers sending messages at scale.
														Your daily limit may fall between 6,000 and 600,000
														message segments per day to the US (2,000 - 200,000
														per day to T-Mobile).
													</FormDescription>
												</div>
											</FormItem>
										</RadioGroup>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</form>
				</Form>
			</CardContent>
			<CardFooter className="flex justify-between">
				<Button variant="outline" onClick={onBack}>
					Back
				</Button>
				<Button
					type="submit"
					onClick={form.handleSubmit(onSubmit)}
					disabled={isLoading}
				>
					{isLoading ? "Registering..." : "Register"}
				</Button>
			</CardFooter>
		</Card>
	);
}
