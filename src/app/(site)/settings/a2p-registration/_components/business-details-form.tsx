import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BusinessDetailsFormValues, businessDetailsSchema } from "./schema";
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { InfoIcon } from "lucide-react";
import { useEffect } from "react";

interface BusinessDetailsFormProps {
	defaultValues?: BusinessDetailsFormValues;
	onSubmit: (values: BusinessDetailsFormValues) => void;
	onBack: () => void;
	isLoading?: boolean;
	legalBusinessName?: string;
}

export function BusinessDetailsForm({
	defaultValues,
	onSubmit,
	onBack,
	isLoading = false,
	legalBusinessName,
}: BusinessDetailsFormProps) {
	const form = useForm<BusinessDetailsFormValues>({
		resolver: zodResolver(businessDetailsSchema),
		defaultValues: defaultValues || {
			profileName: legalBusinessName || "",
			firstName: "",
			lastName: "",
			businessEmail: "",
			countryCode: "United States/Canada",
			businessPhoneNumber: "",
		},
	});

	useEffect(() => {
		if (legalBusinessName && !form.getValues("profileName")) {
			form.setValue("profileName", legalBusinessName);
		}
	}, [legalBusinessName, form]);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Business Details</CardTitle>
				<CardDescription>
					Provide contact information for your business
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r mb-6">
					<div className="flex">
						<div className="flex-shrink-0">
							<InfoIcon className="h-5 w-5 text-blue-500" />
						</div>
						<div className="ml-3">
							<p className="text-sm text-blue-700">
								Use either legal name of the organization which is sending the
								messages, or your own name if this customer profile is not for
								an organization.
							</p>
						</div>
					</div>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="profileName"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Profile name
									</FormLabel>
									<FormControl>
										<Input placeholder="Enter your profile name" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="border-t pt-6">
							<h3 className="text-lg font-semibold mb-4">
								Contact information
							</h3>
							<p className="text-sm text-gray-600 mb-6">
								This can be any person that can answer questions about this
								customer profile, if needed. Please note that you cannot reuse
								contact information between starter customer profiles. Each
								starter profile you create must have unique contact information.
							</p>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<FormField
								control={form.control}
								name="firstName"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											First Name
										</FormLabel>
										<FormControl>
											<Input placeholder="Enter first name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="lastName"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Last Name
										</FormLabel>
										<FormControl>
											<Input placeholder="Enter last name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<FormField
							control={form.control}
							name="businessEmail"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Business email
									</FormLabel>
									<FormControl>
										<Input
											type="email"
											placeholder="Enter your business email"
											{...field}
										/>
									</FormControl>
									<FormDescription>
										Must be a well formed email address with a valid email
										domain. Do not use a disposable email. You cannot register
										more than 10 Sole Proprietor brands to a single business
										email.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="countryCode"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Country Code
									</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select country code" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="United States/Canada">
												United States/Canada
											</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessPhoneNumber"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Business phone number
									</FormLabel>
									<div className="flex">
										<div className="bg-gray-100 flex items-center px-3 border border-r-0 rounded-l-md">
											+1
										</div>
										<FormControl>
											<Input
												className="rounded-l-none"
												placeholder="Enter your business phone number"
												{...field}
											/>
										</FormControl>
									</div>
									<FormDescription>
										Must be valid landline or mobile phone number.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-between pt-6">
							<Button type="button" variant="outline" onClick={onBack}>
								Back
							</Button>
							<Button type="submit" disabled={isLoading}>
								{isLoading ? "Saving..." : "Save and continue"}
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
