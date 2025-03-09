"use client";

import { UseFormReturn } from "react-hook-form";
import * as z from "zod";
import { formSchema } from "../formSchema";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Info } from "lucide-react";

interface StepOneProps {
	form: UseFormReturn<z.infer<typeof formSchema>>;
	handleNextStep: () => Promise<void>;
}

export default function StepOne({ form, handleNextStep }: StepOneProps) {
	return (
		<div className="space-y-6">
			<FormField
				control={form.control}
				name="businessType"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Is your business located in the US/Canada?</FormLabel>
						<FormControl>
							<RadioGroup
								onValueChange={field.onChange}
								defaultValue={field.value}
								className="flex flex-col space-y-1"
							>
								<FormItem className="flex items-center space-x-3 space-y-0">
									<FormControl>
										<RadioGroupItem value="US/Canada" />
									</FormControl>
									<FormLabel className="font-normal">Yes</FormLabel>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-0">
									<FormControl>
										<RadioGroupItem value="Other" />
									</FormControl>
									<FormLabel className="font-normal">No</FormLabel>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="hasEIN"
				render={({ field }) => (
					<FormItem className="space-y-3">
						<FormLabel>
							Do you have an Employer Identification Number (EIN)?
						</FormLabel>
						<FormControl>
							<RadioGroup
								onValueChange={(value) => field.onChange(value === "true")}
								defaultValue={field.value ? "true" : "false"}
								className="flex flex-col space-y-1"
							>
								<FormItem className="flex items-center space-x-3 space-y-0">
									<FormControl>
										<RadioGroupItem value="true" />
									</FormControl>
									<FormLabel className="font-normal">Yes</FormLabel>
								</FormItem>
								<FormItem className="flex items-center space-x-3 space-y-0">
									<FormControl>
										<RadioGroupItem value="false" />
									</FormControl>
									<FormLabel className="font-normal">No</FormLabel>
								</FormItem>
							</RadioGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			{form.watch("hasEIN") && (
				<FormField
					control={form.control}
					name="ein"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Employer Identification Number (EIN)</FormLabel>
							<FormControl>
								<Input placeholder="XX-XXXXXXX" {...field} />
							</FormControl>
							<FormDescription>
								Enter your 9-digit EIN in the format XX-XXXXXXX
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
			)}

			<FormField
				control={form.control}
				name="hasSecondaryProfile"
				render={({ field }) => (
					<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
						<FormControl>
							<Checkbox
								checked={field.value}
								onCheckedChange={field.onChange}
							/>
						</FormControl>
						<div className="space-y-1 leading-none">
							<FormLabel>Create a secondary customer profile</FormLabel>
							<FormDescription>
								Required for A2P 10DLC registration
							</FormDescription>
						</div>
					</FormItem>
				)}
			/>

			<div className="flex justify-end">
				<Button type="button" onClick={handleNextStep}>
					Next Step
				</Button>
			</div>
		</div>
	);
}
