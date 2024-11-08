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

const scrapingFormSchema = z.object({
	scrapingType: z.enum(["username", "post"]),
	username: z.string().optional(),
	postLink: z.string().optional(),
	searchQuery: z.string().optional(),
	scrapLimit: z.string().min(1, "Scrap limit is required"),
	scrapeFollowers: z.boolean().optional(),
	scrapeFollowing: z.boolean().optional(),
	scrapeComments: z.boolean().optional(),
	scrapeLikes: z.boolean().optional(),
});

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
				searchQuery: values.searchQuery,
			},
		});
	};

	const renderLinkedInForm = () => (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleScrapingStart)}
				className="space-y-4"
			>
				<FormField
					control={form.control}
					name="searchQuery"
					render={({ field }) => (
						<FormItem>
							<div className="flex items-center gap-2">
								<FormLabel>Search Query</FormLabel>
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<InfoIcon className="h-4 w-4 text-muted-foreground" />
										</TooltipTrigger>
										<TooltipContent className="max-w-[400px] p-4 space-y-2">
											<p>Search query for LinkedIn profiles. Supports:</p>
											<ul className="list-disc pl-4 space-y-1">
												<li>
													Keywords in quotes for exact match: &quot;Growth
													Marketing&quot;
												</li>
												<li>Boolean operators: OR, AND</li>
												<li>
													Job titles: &quot;Marketing Manager&quot; OR
													&quot;CMO&quot;
												</li>
												<li>
													Companies: &quot;Google&quot; OR &quot;Meta&quot;
												</li>
												<li>
													Industries: &quot;SaaS&quot; OR &quot;Fintech&quot;
												</li>
												<li>
													Locations: &quot;San Francisco&quot; OR &quot;New
													York&quot;
												</li>
												<li>
													Education: &quot;Stanford&quot; OR &quot;MIT&quot;
												</li>
											</ul>
											<p className="font-medium mt-2">Examples:</p>
											<ul className="list-disc pl-4 space-y-1">
												<li>
													&quot;CEO&quot; AND (&quot;Startup&quot; OR &quot;Y
													Combinator&quot;)
												</li>
												<li>
													&quot;Marketing Manager&quot; AND (&quot;SaaS&quot; OR
													&quot;Tech&quot;)
												</li>
												<li>
													&quot;Founder&quot; AND (&quot;Series A&quot; OR
													&quot;Seed Funding&quot;)
												</li>
												<li>
													&quot;Product Manager&quot; AND (&quot;Google&quot; OR
													&quot;Meta&quot; OR &quot;Apple&quot;)
												</li>
											</ul>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>
							</div>
							<FormControl>
								<Input
									placeholder="Enter LinkedIn search query (e.g. 'Software Engineers at Google')"
									{...field}
								/>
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
