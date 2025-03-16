"use client";

import { UseFormReturn } from "react-hook-form";
import * as z from "zod";
import { formSchema } from "../formSchema";
import { Button } from "@/components/ui/button";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormDescription,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Info, ArrowRight, Building2, DollarSign } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

interface StepOneProps {
	form: UseFormReturn<z.infer<typeof formSchema>>;
	handleNextStep: () => Promise<void>;
}

export default function StepOne({ form, handleNextStep }: StepOneProps) {
	return (
		<motion.div
			className="space-y-8"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.4 }}
		>
			<div className="space-y-2">
				<h2 className="text-xl font-semibold">Business Information</h2>
				<p className="text-muted-foreground">
					Let's start with some basic information about your business. This
					information is required for A2P 10DLC registration.
				</p>
			</div>

			<FormField
				control={form.control}
				name="businessType"
				render={({ field }) => (
					<FormItem className="bg-card rounded-lg p-5 border shadow-sm">
						<div className="flex items-start gap-3 mb-3">
							<div className="bg-primary/10 p-2 rounded-full mt-0.5">
								<Building2 className="h-5 w-5 text-primary" />
							</div>
							<div className="flex-1">
								<div className="flex items-center gap-2">
									<FormLabel className="text-base">Business Location</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent className="max-w-80">
												Your business location determines the registration
												requirements. US/Canada businesses follow a specific
												registration process.
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormDescription>
									Select where your business is primarily located
								</FormDescription>
							</div>
						</div>
						<FormControl>
							<RadioGroup
								onValueChange={field.onChange}
								defaultValue={field.value}
								className="flex flex-col space-y-3 mt-2"
							>
								<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
									<FormControl>
										<RadioGroupItem value="US/Canada" />
									</FormControl>
									<div className="space-y-1">
										<FormLabel className="font-medium cursor-pointer">
											US/Canada Business
										</FormLabel>
										<FormDescription className="text-xs">
											My business is primarily based in the United States or
											Canada
										</FormDescription>
									</div>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
									<FormControl>
										<RadioGroupItem value="Other" />
									</FormControl>
									<div className="space-y-1">
										<FormLabel className="font-medium cursor-pointer">
											International Business
										</FormLabel>
										<FormDescription className="text-xs">
											My business is primarily based outside the US/Canada
										</FormDescription>
									</div>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage className="mt-2" />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="hasEIN"
				render={({ field }) => (
					<FormItem className="bg-card rounded-lg p-5 border shadow-sm">
						<div className="flex items-start gap-3 mb-3">
							<div className="bg-primary/10 p-2 rounded-full mt-0.5">
								<DollarSign className="h-5 w-5 text-primary" />
							</div>
							<div className="flex-1">
								<div className="flex items-center gap-2">
									<FormLabel className="text-base">
										Tax Identification
									</FormLabel>
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<Info className="h-4 w-4 text-muted-foreground cursor-help" />
											</TooltipTrigger>
											<TooltipContent className="max-w-80">
												An Employer Identification Number (EIN) is a unique
												identifier assigned by the IRS to businesses operating
												in the US. This is required for A2P 10DLC registration
												for US businesses.
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</div>
								<FormDescription>
									Do you have an Employer Identification Number (EIN)?
								</FormDescription>
							</div>
						</div>
						<FormControl>
							<RadioGroup
								onValueChange={(value) => field.onChange(value === "true")}
								defaultValue={field.value ? "true" : "false"}
								className="flex flex-col space-y-3 mt-2"
							>
								<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
									<FormControl>
										<RadioGroupItem value="true" />
									</FormControl>
									<div className="space-y-1">
										<FormLabel className="font-medium cursor-pointer">
											Yes, I have an EIN
										</FormLabel>
										<FormDescription className="text-xs">
											My business has been assigned an Employer Identification
											Number by the IRS
										</FormDescription>
									</div>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer data-[state=checked]:border-primary data-[state=checked]:bg-primary/5">
									<FormControl>
										<RadioGroupItem value="false" />
									</FormControl>
									<div className="space-y-1">
										<FormLabel className="font-medium cursor-pointer">
											No, I don't have an EIN
										</FormLabel>
										<FormDescription className="text-xs">
											My business does not have an Employer Identification
											Number
										</FormDescription>
									</div>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage className="mt-2" />
					</FormItem>
				)}
			/>

			{form.watch("hasEIN") && (
				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.3 }}
				>
					<FormField
						control={form.control}
						name="ein"
						render={({ field }) => (
							<FormItem className="bg-card rounded-lg p-5 border shadow-sm">
								<div className="flex items-start gap-3 mb-3">
									<div className="bg-primary/10 p-2 rounded-full mt-0.5">
										<Info className="h-5 w-5 text-primary" />
									</div>
									<div className="flex-1">
										<div className="flex items-center gap-2">
											<FormLabel className="text-base">EIN Details</FormLabel>
											<TooltipProvider>
												<Tooltip>
													<TooltipTrigger asChild>
														<Info className="h-4 w-4 text-muted-foreground cursor-help" />
													</TooltipTrigger>
													<TooltipContent className="max-w-80">
														Your EIN is a 9-digit number assigned by the IRS.
														It's typically formatted as XX-XXXXXXX.
													</TooltipContent>
												</Tooltip>
											</TooltipProvider>
										</div>
										<FormDescription>
											Enter your 9-digit Employer Identification Number
										</FormDescription>
									</div>
								</div>
								<FormControl>
									<Input
										placeholder="XX-XXXXXXX"
										{...field}
										className="mt-2 font-mono h-10"
									/>
								</FormControl>
								<FormDescription className="mt-2 text-xs">
									Format: XX-XXXXXXX (e.g., 12-3456789). This information is
									kept secure and only used for registration purposes.
								</FormDescription>
								<FormMessage className="mt-1" />
							</FormItem>
						)}
					/>
				</motion.div>
			)}

			<div className="flex justify-between pt-4">
				<div className="text-sm text-muted-foreground">
					Step 1 of 2: Business Information
				</div>
				<Button
					type="button"
					onClick={handleNextStep}
					size="lg"
					className="gap-2 px-6"
				>
					Continue to Business Details
					<ArrowRight className="h-4 w-4" />
				</Button>
			</div>
		</motion.div>
	);
}
