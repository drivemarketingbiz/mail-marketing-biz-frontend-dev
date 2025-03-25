import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CustomerProfileFormValues, customerProfileSchema } from "./schema";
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
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { InfoIcon } from "lucide-react";

interface CustomerProfileFormProps {
	defaultValues?: CustomerProfileFormValues;
	onSubmit: (values: CustomerProfileFormValues) => void;
	onBack: () => void;
	hasTaxId?: boolean;
	isLoading?: boolean;
}

const businessTypes = [
	"Partnership",
	"Corporation",
	"Co-operative",
	"Limited Liability Corporation",
	"Non-profit Corporation",
];

const registrationIdTypes = [
	"USA: Employer Identification Number (EIN)",
	"Canada: Canadian Business Number (CBN)",
	"Great Britain: Company Number",
	"Australia: Company Number from ASIC (ACN)",
	"India: Corporate Identity Number",
	"VAT Number",
	"Israel: Registration Number",
	"Other",
];

const businessIndustries = [
	"Automotive",
	"Agriculture",
	"Banking",
	"Construction",
	"Consumer",
	"Education",
	"Engineering",
	"Energy",
	"Oil & Gas",
	"Fast moving consumer goods",
	"Financial",
	"Fintech",
	"Food & Beverage",
	"Government",
	"Healthcare",
	"Hospitality",
	"Insurance",
	"Legal",
	"Manufacturing",
];

const businessRegions = [
	{ id: "africa", label: "Africa" },
	{ id: "asia", label: "Asia" },
	{ id: "europe", label: "Europe" },
	{ id: "latin_america", label: "Latin America" },
	{ id: "usa_canada", label: "USA and Canada" },
];

export function CustomerDetailsForm({
	defaultValues,
	onSubmit,
	onBack,
	hasTaxId,
	isLoading = false,
}: CustomerProfileFormProps) {
	const form = useForm<CustomerProfileFormValues>({
		resolver: zodResolver(customerProfileSchema),
		defaultValues: defaultValues || {
			legalBusinessName: "",
			businessIdentity: "DIRECT_CUSTOMER",
			businessType: "",
			registrationIdType: "USA: Employer Identification Number (EIN)",
			registrationNumber: "",
			businessIndustry: "",
			website: "",
			businessRegions: [],
		},
	});

	// Show registration number field only if user has tax ID
	const showRegistrationNumber = hasTaxId === true;

	return (
		<Card>
			<CardHeader>
				<CardTitle>Create Customer Profile</CardTitle>
				<CardDescription>
					These details are important for your messaging limits!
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
								Twilio will submit information from this Customer Profile to{" "}
								<a
									href="https://www.tcr.org/"
									target="_blank"
									rel="noopener noreferrer"
									className="text-blue-700 underline"
								>
									The Campaign Registry (TCR)
								</a>{" "}
								during A2P Brand registration. Based on this information, TCR
								generates a trust score which determines your A2P messaging
								limits.{" "}
								<strong>To get the highest possible messaging limits</strong>,
								please create this profile with the details that exactly match
								those in your business registration documents. If there are any
								differences - for example, in the business name or address -
								your messaging limits will be lower.{" "}
								<a
									href="https://support.twilio.com/hc/en-us/articles/1260803225669-How-do-I-register-for-A2P-10DLC-"
									target="_blank"
									rel="noopener noreferrer"
									className="text-blue-700 underline"
								>
									Learn more
								</a>
							</p>
						</div>
					</div>
				</div>

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						<FormField
							control={form.control}
							name="legalBusinessName"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Legal business name
									</FormLabel>
									<FormControl>
										<Input
											placeholder="Enter your legal business name"
											{...field}
										/>
									</FormControl>
									<FormDescription>
										If you're registering a US entity, please enter the exact
										legal business name as registered with the EIN, which can be
										found on the CP 575 EIN Confirmation Letter.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessIdentity"
							render={({ field }) => (
								<FormItem className="space-y-3">
									<FormLabel className="text-base font-semibold">
										Business Identity
									</FormLabel>
									<FormControl>
										<RadioGroup
											onValueChange={field.onChange}
											defaultValue="DIRECT_CUSTOMER"
											className="flex flex-col space-y-3"
										>
											<FormItem className="flex items-start space-x-3 space-y-0">
												<FormControl>
													<RadioGroupItem value="DIRECT_CUSTOMER" />
												</FormControl>
												<div className="space-y-1">
													<FormLabel className="font-normal">
														Direct Customer
													</FormLabel>
													<FormDescription>
														My business uses Twilio to communicate internally or
														with our customers
													</FormDescription>
												</div>
											</FormItem>
											<FormItem className="flex items-start space-x-3 space-y-0 opacity-50">
												<FormControl>
													<RadioGroupItem
														value="ISV_RESELLER_PARTNER"
														disabled
													/>
												</FormControl>
												<div className="space-y-1">
													<FormLabel className="font-normal">
														ISV, Reseller, or Partner
													</FormLabel>
													<FormDescription>
														My business uses Twilio in a product that I sell to
														my customers
													</FormDescription>
												</div>
											</FormItem>
											<FormItem className="flex items-start space-x-3 space-y-0 opacity-50">
												<FormControl>
													<RadioGroupItem value="DONT_KNOW" disabled />
												</FormControl>
												<div className="space-y-1">
													<FormLabel className="font-normal">
														I don't know
													</FormLabel>
												</div>
											</FormItem>
										</RadioGroup>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessType"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Business Type
									</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="--- Select Business Type ---" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{businessTypes.map((type) => (
												<SelectItem key={type} value={type}>
													{type}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="registrationIdType"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Business Registration ID Type
									</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="--- Select Registration ID Type ---" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{registrationIdTypes.map((type) => (
												<SelectItem key={type} value={type}>
													{type}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{showRegistrationNumber && (
							<FormField
								control={form.control}
								name="registrationNumber"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="text-base font-semibold">
											Business Registration Number
										</FormLabel>
										<FormControl>
											<Input
												placeholder="XX-XXXXXXX"
												{...field}
												onChange={(e) => {
													// Allow only numbers and one hyphen
													const value = e.target.value;
													// Format as XX-XXXXXXX if user is typing numbers
													if (value.length > 0 && /^[0-9-]*$/.test(value)) {
														// Only allow one hyphen at position 2
														if (value.length === 2 && !value.includes("-")) {
															field.onChange(value + "-");
														} else if (value.length <= 10) {
															// Max length with hyphen is 10
															field.onChange(value);
														}
													} else if (value === "") {
														field.onChange("");
													}
												}}
											/>
										</FormControl>
										<FormDescription>
											Enter the EIN / Tax ID exactly as it appears in the EIN
											listing, including the hyphen (XX-XXXXXXX format). This
											must match the legal business name registered with the
											IRS.
										</FormDescription>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						<FormField
							control={form.control}
							name="businessIndustry"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Business Industry
									</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="--- Select Business Industry ---" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{businessIndustries.map((industry) => (
												<SelectItem key={industry} value={industry}>
													{industry}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="website"
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-base font-semibold">
										Website Url
									</FormLabel>
									<FormControl>
										<Input placeholder="https://example.com" {...field} />
									</FormControl>
									<FormDescription>
										The provided website should be reflective of the registered
										brand and accessible.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="businessRegions"
							render={() => (
								<FormItem>
									<div className="mb-4">
										<FormLabel className="text-base font-semibold">
											Business Regions of Operations
										</FormLabel>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										{businessRegions.map((region) => (
											<FormField
												key={region.id}
												control={form.control}
												name="businessRegions"
												render={({ field }) => {
													return (
														<FormItem
															key={region.id}
															className="flex flex-row items-start space-x-3 space-y-0"
														>
															<FormControl>
																<Checkbox
																	checked={field.value?.includes(region.id)}
																	onCheckedChange={(checked) => {
																		const currentValue = field.value || [];
																		return checked
																			? field.onChange([
																					...currentValue,
																					region.id,
																			  ])
																			: field.onChange(
																					currentValue.filter(
																						(value) => value !== region.id
																					)
																			  );
																	}}
																/>
															</FormControl>
															<FormLabel className="font-normal">
																{region.label}
															</FormLabel>
														</FormItem>
													);
												}}
											/>
										))}
									</div>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-between">
							<Button
								type="button"
								variant="outline"
								onClick={onBack}
								disabled={isLoading}
							>
								Back
							</Button>
							<Button type="submit" loading={isLoading}>
								Save and continue
							</Button>
						</div>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}
