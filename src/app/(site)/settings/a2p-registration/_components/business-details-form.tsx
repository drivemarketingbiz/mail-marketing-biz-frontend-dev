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

interface BusinessDetailsFormProps {
	defaultValues?: BusinessDetailsFormValues;
	onSubmit: (values: BusinessDetailsFormValues) => void;
	onBack: () => void;
	hasTaxId?: boolean;
}

export function BusinessDetailsForm({
	defaultValues,
	onSubmit,
	onBack,
	hasTaxId,
}: BusinessDetailsFormProps) {
	const form = useForm<BusinessDetailsFormValues>({
		resolver: zodResolver(businessDetailsSchema),
		defaultValues: defaultValues || {
			businessName: "",
			businessType: "PRIVATE_PROFIT",
			taxId: "",
			stockSymbol: "",
			stockExchange: "",
			website: "",
		},
	});

	const watchBusinessType = form.watch("businessType");
	const isPublicCompany = watchBusinessType === "PUBLIC_PROFIT";

	// Determine if we should show the tax ID field
	// If hasTaxId is undefined, we show it (backward compatibility)
	// If hasTaxId is true, we show it
	// If hasTaxId is false, we hide it
	const showTaxIdField = hasTaxId !== false;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Business Details</CardTitle>
				<CardDescription>
					Provide information about your business entity for A2P 10DLC
					registration.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="businessName"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Business Name</FormLabel>
									<FormControl>
										<Input placeholder="Enter your business name" {...field} />
									</FormControl>
									<FormDescription>
										Enter the legal name of your business as it appears on
										official documents.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessType"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Business Type</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select business type" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="PRIVATE_PROFIT">
												Private For-Profit
											</SelectItem>
											<SelectItem value="PUBLIC_PROFIT">
												Public For-Profit
											</SelectItem>
											<SelectItem value="NON_PROFIT">Non-Profit</SelectItem>
											<SelectItem value="GOVERNMENT">Government</SelectItem>
											<SelectItem value="OTHER">Other</SelectItem>
										</SelectContent>
									</Select>
									<FormDescription>
										Select the type of business entity you are registering.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						{showTaxIdField && (
							<FormField
								control={form.control}
								name="taxId"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Tax ID</FormLabel>
										<FormControl>
											<Input placeholder="Enter your tax ID" {...field} />
										</FormControl>
										<FormDescription>
											For US businesses, enter your EIN (Employer Identification
											Number).
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						{isPublicCompany && (
							<>
								<FormField
									control={form.control}
									name="stockSymbol"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Stock Symbol</FormLabel>
											<FormControl>
												<Input
													placeholder="Enter your stock symbol"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Enter the stock symbol/ticker for your publicly traded
												company.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="stockExchange"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Stock Exchange</FormLabel>
											<FormControl>
												<Input
													placeholder="Enter your stock exchange"
													{...field}
												/>
											</FormControl>
											<FormDescription>
												Enter the stock exchange where your company is listed
												(e.g., NYSE, NASDAQ).
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>
							</>
						)}

						<FormField
							control={form.control}
							name="website"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Website</FormLabel>
									<FormControl>
										<Input placeholder="https://www.example.com" {...field} />
									</FormControl>
									<FormDescription>
										Enter your business website URL.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-between">
							<Button type="button" variant="outline" onClick={onBack}>
								Back
							</Button>
							<Button type="submit">Continue</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
