import { UseFormReturn } from "react-hook-form";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
	FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { linkedinFormSchema } from "./linkedinForm";
import { z } from "zod";
import { Switch } from "@/components/ui/switch";
import {
	Select,
	SelectTrigger,
	SelectValue,
	SelectContent,
	SelectItem,
} from "@/components/ui/select";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact } from "@/interfaces/job";

interface SearchFormProps {
	form: UseFormReturn<z.infer<typeof linkedinFormSchema>>;
}

export function SearchForm({ form }: SearchFormProps) {
	const isContinuous = form.watch("isContinuous");
	const contactLists = useApiQuery<Response<Contact[]>>(
		["contact-lists"],
		"/contacts"
	);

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
				name="isContinuous"
				render={({ field }) => (
					<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
						<div className="space-y-0.5">
							<FormLabel className="text-base">Continuous Scraping</FormLabel>
							<FormDescription>
								Automatically scrape new profiles that match your search
								criteria
							</FormDescription>
						</div>
						<FormControl>
							<Switch checked={field.value} onCheckedChange={field.onChange} />
						</FormControl>
					</FormItem>
				)}
			/>

			{isContinuous && Number(contactLists.data?.data?.length) > 0 && (
				<FormField
					control={form.control}
					name="contactListId"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Contact List (Optional)</FormLabel>
							<Select onValueChange={field.onChange} defaultValue={field.value}>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder="Select a contact list" />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									{contactLists.data?.data?.map((list) => (
										<SelectItem key={list.id} value={list.id}>
											{list.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							<FormDescription>
								Choose a list to save the scraped contacts
							</FormDescription>
							<FormMessage />
						</FormItem>
					)}
				/>
			)}

			<FormField
				control={form.control}
				name="scrapLimit"
				render={({ field }) => (
					<FormItem>
						<FormLabel>
							{isContinuous ? "Daily Lead Limit" : "Scrap Limit"}
						</FormLabel>
						<FormControl>
							<Input
								type="number"
								min="1"
								placeholder={
									isContinuous
										? "Enter number of leads to collect per day (5-1000)"
										: "Enter number of emails you want to collect"
								}
								{...field}
							/>
						</FormControl>
						<FormDescription>
							{isContinuous && "Recommended range: 5-1000 leads per day"}
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>
		</div>
	);
}
