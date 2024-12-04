"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiRefetch } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { ScrapingSources } from "@/enums";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

const scrapingFormSchema = z
	.object({
		scrapingType: z.enum(["username", "post"]),
		username: z.string().optional(),
		postLink: z.string().optional(),
		searchQuery: z.string().optional(),
		jobTitles: z.string().optional(),
		companies: z.string().optional(),
		industries: z.string().optional(),
		locations: z.string().optional(),
		education: z.string().optional(),
		scrapLimit: z.string().min(1, "Scrap limit is required"),
		scrapeFollowers: z.boolean().optional(),
		scrapeFollowing: z.boolean().optional(),
		scrapeComments: z.boolean().optional(),
		scrapeLikes: z.boolean().optional(),
	})
	.refine(
		(data) => {
			if (!data.username && !data.postLink) {
				return !!(
					data.jobTitles ||
					data.companies ||
					data.industries ||
					data.locations ||
					data.education
				);
			}
			return true;
		},
		{
			message: "At least one search field is required",
			path: ["jobTitles"],
		}
	);

type ScrapingFormValues = z.infer<typeof scrapingFormSchema>;

interface ScrapingDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	selectedSource: string | null;
}

export default function ScrapingDialog({
	isOpen,
	onOpenChange,
	selectedSource,
}: ScrapingDialogProps) {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const form = useForm<ScrapingFormValues>({
		resolver: zodResolver(scrapingFormSchema),
		defaultValues: {
			scrapingType: "username",
			username: "",
			postLink: "",
			searchQuery: "",
			jobTitles: "",
			companies: "",
			industries: "",
			locations: "",
			education: "",
			scrapLimit: "",
			scrapeFollowers: false,
			scrapeFollowing: false,
			scrapeComments: false,
			scrapeLikes: false,
		},
	});

	const refetchScrapingJobs = useApiRefetch();

	const { mutate: startScraping, isPending: isScrapingPending } =
		useApiMutation("/scraping-jobs", "POST", {
			onSuccess: () => {
				toast({
					title: "Scraping job started",
					description: `Started scraping ${selectedSource} data.`,
				});
				refetchScrapingJobs(["scraping-jobs"]);
				onOpenChange(false);
				form.reset();
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	const handleScrapingStart = (values: ScrapingFormValues) => {
		const searchParts = [];

		if (values.jobTitles) {
			const titles = values.jobTitles.split(",").map((t) => `"${t.trim()}"`);
			searchParts.push(`(${titles.join(" OR ")})`);
		}

		if (values.companies) {
			const companies = values.companies.split(",").map((c) => `"${c.trim()}"`);
			searchParts.push(`(${companies.join(" OR ")})`);
		}

		if (values.industries) {
			const industries = values.industries
				.split(",")
				.map((i) => `"${i.trim()}"`);
			searchParts.push(`(${industries.join(" OR ")})`);
		}

		if (values.locations) {
			const locations = values.locations.split(",").map((l) => `"${l.trim()}"`);
			searchParts.push(`(${locations.join(" OR ")})`);
		}

		if (values.education) {
			const education = values.education.split(",").map((e) => `"${e.trim()}"`);
			searchParts.push(`(${education.join(" OR ")})`);
		}

		const constructedSearchQuery = searchParts.join(" AND ");

		startScraping({
			params: {},
			body: {
				username: values.username,
				type: selectedSource,
				scrapLimit: values.scrapLimit,
				method: values.scrapingType || "username",
				postLink: values.postLink,
				scrapeFollowers: values.scrapeFollowers,
				scrapeFollowing: values.scrapeFollowing,
				scrapeComments: values.scrapeComments,
				scrapeLikes: values.scrapeLikes,
				searchQuery: constructedSearchQuery,
			},
		});
	};

	const renderLinkedInForm = () => (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleScrapingStart)}
				className="space-y-4"
			>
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
									<Input
										placeholder="e.g. San Francisco, New York"
										{...field}
									/>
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

				<div className="flex justify-end">
					<Button type="submit" loading={isScrapingPending}>
						Start Collecting
					</Button>
				</div>
			</form>
		</Form>
	);

	const renderInstagramForm = () => (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleScrapingStart)}
				className="space-y-4"
			>
				<Tabs
					defaultValue={form.watch("scrapingType")}
					onValueChange={(value) =>
						form.setValue("scrapingType", value as "username" | "post")
					}
				>
					<TabsList className="grid w-full grid-cols-2 mb-4">
						<TabsTrigger value="username">Username</TabsTrigger>
						<TabsTrigger value="post">Post Link</TabsTrigger>
					</TabsList>
					<TabsContent value="username" className="space-y-4">
						<FormField
							control={form.control}
							name="username"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Username</FormLabel>
									<FormControl>
										<Input placeholder="Enter Instagram username" {...field} />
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
						<div className="flex space-x-4 mt-2">
							<FormField
								control={form.control}
								name="scrapeFollowers"
								render={({ field }) => (
									<FormItem className="flex flex-row items-center gap-2">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<FormLabel className="!m-0">Scrape Followers</FormLabel>
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="scrapeFollowing"
								render={({ field }) => (
									<FormItem className="flex flex-row items-center gap-2">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<FormLabel className="!m-0">Scrape Following</FormLabel>
									</FormItem>
								)}
							/>
						</div>
					</TabsContent>
					<TabsContent value="post" className="space-y-4">
						<FormField
							control={form.control}
							name="postLink"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Post Link</FormLabel>
									<FormControl>
										<Input placeholder="Enter Instagram post link" {...field} />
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
						<div className="flex items-center gap-4 mt-2">
							<FormField
								control={form.control}
								name="scrapeComments"
								render={({ field }) => (
									<FormItem className="flex flex-row items-center gap-2">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<FormLabel className="!m-0">Scrape Comments</FormLabel>
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="scrapeLikes"
								render={({ field }) => (
									<FormItem className="flex flex-row items-center gap-2">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
										<FormLabel className="!m-0">Scrape Likes</FormLabel>
									</FormItem>
								)}
							/>
						</div>
					</TabsContent>
				</Tabs>
				<div className="flex justify-end">
					<Button type="submit" loading={isScrapingPending}>
						Start Collecting
					</Button>
				</div>
			</form>
		</Form>
	);

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Start Collecting Emails</DialogTitle>
					<DialogDescription>
						{selectedSource === ScrapingSources.INSTAGRAM
							? "Start collecting emails from Instagram"
							: "Start collecting emails from LinkedIn"}
					</DialogDescription>
				</DialogHeader>
				{selectedSource === ScrapingSources.INSTAGRAM
					? renderInstagramForm()
					: renderLinkedInForm()}
			</DialogContent>
		</Dialog>
	);
}
