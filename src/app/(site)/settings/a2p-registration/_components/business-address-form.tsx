import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BusinessAddressFormValues, businessAddressSchema } from "./schema";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { InfoIcon } from "lucide-react";
import { useState } from "react";

interface BusinessAddressFormProps {
	defaultValues?: BusinessAddressFormValues;
	onSubmit: (values: BusinessAddressFormValues) => void;
	onBack: () => void;
	isLoading?: boolean;
}

export function BusinessAddressForm({
	defaultValues,
	onSubmit,
	onBack,
	isLoading = false,
}: BusinessAddressFormProps) {
	const [addressType, setAddressType] = useState<"new" | "existing">("new");

	const form = useForm<BusinessAddressFormValues>({
		resolver: zodResolver(businessAddressSchema),
		defaultValues: defaultValues || {
			country: "United States - US",
			streetAddress: "",
			streetAddressLine2: "",
			city: "",
			stateProvinceRegion: "",
			postalZipCode: "",
		},
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle>Business Address</CardTitle>
				<CardDescription>
					Provide the physical address for your business
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="space-y-6">
					<RadioGroup
						defaultValue="new"
						value={addressType}
						onValueChange={(value) =>
							setAddressType(value as "new" | "existing")
						}
						className="flex flex-col space-y-3"
					>
						<div className="flex items-center space-x-2">
							<RadioGroupItem value="new" id="new-address" />
							<label
								htmlFor="new-address"
								className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
							>
								Enter new address
							</label>
						</div>
						<div className="flex items-center space-x-2">
							<RadioGroupItem value="existing" id="existing-address" disabled />
							<label
								htmlFor="existing-address"
								className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
							>
								Select from existing addresses
							</label>
						</div>
					</RadioGroup>

					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
							<FormField
								control={form.control}
								name="country"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Country
										</FormLabel>
										<Select
											onValueChange={field.onChange}
											defaultValue={field.value}
										>
											<FormControl>
												<SelectTrigger>
													<SelectValue placeholder="Select country" />
												</SelectTrigger>
											</FormControl>
											<SelectContent>
												<SelectItem value="United States - US">
													United States - US
												</SelectItem>
												<SelectItem value="Canada">Canada</SelectItem>
											</SelectContent>
										</Select>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="streetAddress"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Street Address
										</FormLabel>
										<FormControl>
											<Input placeholder="Enter street address" {...field} />
										</FormControl>
										<FormDescription>
											Must be valid US or Canadian address (PO boxes are also
											accepted). You cannot register more than 10 Sole
											Proprietor brands with the same address.
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="streetAddressLine2"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Street Address Line 2
										</FormLabel>
										<FormControl>
											<Input
												placeholder="Apartment, suite, unit, building, floor, etc."
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="city"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											City
										</FormLabel>
										<FormControl>
											<Input placeholder="Enter city" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="stateProvinceRegion"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											State/Province/Region
										</FormLabel>
										<FormControl>
											<Input
												placeholder="Enter state, province, or region"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="postalZipCode"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Postal/Zip code
										</FormLabel>
										<FormControl>
											<Input
												placeholder="Enter postal or zip code"
												{...field}
											/>
										</FormControl>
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
				</div>
			</CardContent>
		</Card>
	);
}
