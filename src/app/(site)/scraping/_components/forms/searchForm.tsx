import { UseFormReturn } from "react-hook-form";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { linkedinFormSchema } from "./linkedinForm";
import { z } from "zod";

interface SearchFormProps {
	form: UseFormReturn<z.infer<typeof linkedinFormSchema>>;
}

export function SearchForm({ form }: SearchFormProps) {
	return (
		<div className="space-y-4">
			<div className="grid grid-cols-2 gap-4">
				<FormField
					control={form.control}
					name="jobTitles"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Job Titles</FormLabel>
							<FormControl>
								<Input placeholder="e.g. Marketing Manager, CMO" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="companies"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Companies</FormLabel>
							<FormControl>
								<Input placeholder="e.g. Google, Meta, Apple" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<FormField
					control={form.control}
					name="industries"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Industries</FormLabel>
							<FormControl>
								<Input placeholder="e.g. SaaS, Fintech" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="locations"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Locations</FormLabel>
							<FormControl>
								<Input placeholder="e.g. San Francisco, New York" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<FormField
				control={form.control}
				name="education"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Education</FormLabel>
						<FormControl>
							<Input placeholder="e.g. Stanford, MIT" {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="scrapLimit"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Scrap Limit</FormLabel>
						<FormControl>
							<Input
								type="number"
								placeholder="Enter number of emails you want to collect"
								{...field}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
