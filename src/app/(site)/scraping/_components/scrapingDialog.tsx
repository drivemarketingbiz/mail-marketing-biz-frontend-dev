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
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation, useApiRefetch } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { ScrapingSources } from "@/enums";
import { Textarea } from "@/components/ui/textarea";
import { IoCloudUploadOutline } from "react-icons/io5";
import { useState } from "react";

const scrapingFormSchema = z
	.object({
		activeTab: z.enum(["search", "bulk-links", "csv-upload"]),
		scrapingType: z.enum(["username", "post"]),
		username: z.string().optional(),
		postLink: z.string().optional(),
		searchQuery: z.string().optional(),
		jobTitles: z.string().optional(),
		companies: z.string().optional(),
		industries: z.string().optional(),
		locations: z.string().optional(),
		education: z.string().optional(),
		scrapLimit: z.string().optional(),
		scrapeFollowers: z.boolean().optional(),
		scrapeFollowing: z.boolean().optional(),
		scrapeComments: z.boolean().optional(),
		scrapeLikes: z.boolean().optional(),
		linkedinUrls: z.string().optional(),
		csvFile: z.any().optional(),
	})
	.superRefine((data, ctx) => {
		switch (data.activeTab) {
			case "search":
				if (!data.scrapLimit) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "Scrap limit is required",
						path: ["scrapLimit"],
					});
				}

				const hasSearchField = !!(
					data.jobTitles ||
					data.companies ||
					data.industries ||
					data.locations ||
					data.education
				);

				if (!hasSearchField) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "At least one search field is required",
						path: ["jobTitles"],
					});
				}
				break;

			case "bulk-links":
				if (!data.linkedinUrls?.trim()) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "LinkedIn URLs are required",
						path: ["linkedinUrls"],
					});
				}
				break;

			case "csv-upload":
				if (!data.csvFile) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "CSV file is required",
						path: ["csvFile"],
					});
				}
				break;
		}
	});

type ScrapingFormValues = z.infer<typeof scrapingFormSchema>;

interface ScrapingDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	selectedSource: string | null;
}

const extractUrlsFromCsv = async (file: File): Promise<string[]> => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const text = event.target?.result as string;
				const lines = text.split("\n");

				// Find the linkedin_url column index
				const headers = lines[0].toLowerCase().split(",");
				const urlColumnIndex = headers.findIndex(
					(header) =>
						header.trim() === "linkedin_url" || header.trim() === "url"
				);

				if (urlColumnIndex === -1) {
					throw new Error(
						"CSV file must contain a 'linkedin_url' or 'url' column"
					);
				}

				// Extract URLs from the column
				const urls = lines
					.slice(1)
					.map((line) => line.split(",")[urlColumnIndex]?.trim())
					.filter((url) => url && url.length > 0);

				resolve(urls);
			} catch (error) {
				reject(error);
			}
		};
		reader.onerror = () => reject(new Error("Failed to read file"));
		reader.readAsText(file);
	});
};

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
			activeTab: "search",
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
			linkedinUrls: "",
			csvFile: null,
		},
	});

	const handleTabChange = (value: string) => {
		form.setValue("activeTab", value as "search" | "bulk-links" | "csv-upload");
	};

	const handleFileUpload = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (file) {
			try {
				const urls = await extractUrlsFromCsv(file);
				form.setValue("csvFile", file);
				form.setValue("linkedinUrls", urls.join("\n"));
			} catch (error) {
				toast({
					title: "Error processing CSV",
					description:
						error instanceof Error
							? error.message
							: "Failed to process CSV file",
					variant: "destructive",
				});
			}
		}
	};

	const handleSubmit = (values: ScrapingFormValues) => {
		if (selectedSource === "linkedin") {
			if (values.activeTab === "search") {
				handleScrapingStart(values);
			} else if (
				values.activeTab === "bulk-links" ||
				values.activeTab === "csv-upload"
			) {
				handleBulkLinksScrapingStart(values);
			}
		}
	};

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

	const {
		mutate: startBulkLinksScraping,
		isPending: isBulkLinksScrapingPending,
	} = useApiMutation("/scraping-jobs/linkedin/bulk-scrape", "POST", {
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
				linkedinUrls: values.linkedinUrls,
			},
		});
	};

	const handleBulkLinksScrapingStart = (values: ScrapingFormValues) => {
		const urls = values.linkedinUrls
			?.split(/[\n,]/)
			.map((url) => url.trim())
			.filter((url) => url.length > 0)
			.join("\n");

		startBulkLinksScraping({
			params: {},
			body: {
				urls: urls,
			},
		});
	};

	const renderLinkedInForm = () => (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
				<Tabs defaultValue="search" onValueChange={handleTabChange}>
					<TabsList className="grid w-full grid-cols-3 mb-4">
						<TabsTrigger value="search">Search</TabsTrigger>
						<TabsTrigger value="bulk-links">Bulk Links</TabsTrigger>
						<TabsTrigger value="csv-upload">CSV Upload</TabsTrigger>
					</TabsList>

					<TabsContent value="search" className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="jobTitles"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Job Titles</FormLabel>
										<FormControl>
											<Input
												placeholder="e.g. Marketing Manager, CMO"
												{...field}
											/>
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
											<Input
												placeholder="e.g. Google, Meta, Apple"
												{...field}
											/>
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
					</TabsContent>

					<TabsContent value="bulk-links" className="space-y-4">
						<FormField
							control={form.control}
							name="linkedinUrls"
							render={({ field }) => (
								<FormItem>
									<FormLabel>LinkedIn Profile URLs</FormLabel>
									<FormControl>
										<Textarea
											placeholder="https://linkedin.com/in/profile1, https://linkedin.com/in/profile2"
											className="min-h-[150px]"
											{...field}
										/>
									</FormControl>
									<p className="text-sm text-muted-foreground mt-2">
										Note: The URLs should be separated by commas.
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</TabsContent>

					<TabsContent value="csv-upload" className="space-y-4">
						<FormField
							control={form.control}
							name="csvFile"
							render={({ field }) => (
								<FormItem>
									<div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center cursor-pointer hover:border-primary transition-colors">
										<Input
											type="file"
											accept=".csv"
											className="hidden"
											id="csv-upload"
											onChange={(e) => {
												handleFileUpload(e);
												field.onChange(e);
											}}
										/>
										<label htmlFor="csv-upload" className="cursor-pointer">
											<div className="space-y-2">
												<div className="flex justify-center">
													<IoCloudUploadOutline className="h-10 w-10 text-gray-400" />
												</div>
												<div className="text-sm text-muted-foreground">
													Upload a CSV file containing LinkedIn profile URLs
												</div>
											</div>
										</label>
									</div>

									<p className="text-sm text-muted-foreground mt-2">
										Note: The CSV file should have a column named "linkedin_url"
										containing the LinkedIn profile URLs.
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</TabsContent>

					<div className="flex justify-end pt-4">
						<Button
							type="submit"
							loading={isScrapingPending || isBulkLinksScrapingPending}
						>
							Start Collecting
						</Button>
					</div>
				</Tabs>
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
						{selectedSource === "instagram"
							? "Start collecting emails from Instagram"
							: "Start collecting emails from LinkedIn"}
					</DialogDescription>
				</DialogHeader>
				{selectedSource === "instagram"
					? renderInstagramForm()
					: renderLinkedInForm()}
			</DialogContent>
		</Dialog>
	);
}
