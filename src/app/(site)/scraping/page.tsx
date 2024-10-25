"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll } from "react-icons/md";
import { RiCloseCircleLine, RiProgress8Fill } from "react-icons/ri";
import ScrapingJobsTable from "./_components/scrapingJobsTable";
import { MdPendingActions } from "react-icons/md";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import { useState } from "react";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { ScrapingSources } from "@/enums";

const KPIs = [
	{
		label: "Total Scrapping Jobs",
		value: 3,
		change: 70,
		icon: RiProgress8Fill,
	},
	{
		label: "Scrapping Jobs In Progress",
		value: 0,
		change: 0,
		icon: MdPendingActions,
	},
	{
		label: "Completed Scrapping Jobs",
		value: 3,
		change: 100,
		icon: MdDoneAll,
	},
	{
		label: "Failed Scrapping Jobs",
		value: 0,
		change: 0,
		icon: RiCloseCircleLine,
	},
];

const supportedScrapingSources = [
	{
		label: "Instagram",
		source: ScrapingSources.INSTAGRAM,
		image: "/images/social-icons/instagram.svg",
	},
	{
		label: "TikTok",
		source: ScrapingSources.TIKTOK,
		image: "/images/social-icons/tiktok.svg",
	},
	{
		label: "X (Twitter)",
		source: ScrapingSources.TWITTER,
		image: "/images/social-icons/twitter.svg",
	},
];

const scrapingFormSchema = z.object({
	scrapingType: z.enum(["username", "post"]),
	username: z.string().optional(),
	postLink: z.string().optional(),
	scrapLimit: z.string().min(1, "Scrap limit is required"),
	scrapeFollowers: z.boolean().optional(),
	scrapeFollowing: z.boolean().optional(),
	scrapeComments: z.boolean().optional(),
	scrapeLikes: z.boolean().optional(),
});

type ScrapingFormValues = z.infer<typeof scrapingFormSchema>;

export default function Scraping() {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [selectedSource, setSelectedSource] = useState<string | null>(null);
	const { toast } = useToast();

	const form = useForm<ScrapingFormValues>({
		resolver: zodResolver(scrapingFormSchema),
		defaultValues: {
			scrapingType: "username",
			username: "",
			postLink: "",
			scrapLimit: "",
			scrapeFollowers: false,
			scrapeFollowing: false,
			scrapeComments: false,
			scrapeLikes: false,
		},
	});

	const showErrorToast = useErrorToast();

	const { mutate: startScraping, isPending: isScrapingPending } =
		useApiMutation("/scraping-jobs", "POST", {
			onSuccess: () => {
				toast({
					title: "Scraping job started",
					description: `Started scraping ${selectedSource} data.`,
				});

				setIsDialogOpen(false);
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
			},
		});
	};

	const renderScrapingForm = () => {
		if (selectedSource === ScrapingSources.TIKTOK) {
			return (
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleScrapingStart)}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="username"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Username</FormLabel>
									<FormControl>
										<Input placeholder="Enter TikTok username" {...field} />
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
											placeholder="Enter scrap limit"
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
						<div className="flex justify-end">
							<Button type="submit" loading={isScrapingPending}>
								Start Scraping
							</Button>
						</div>
					</form>
				</Form>
			);
		} else if (selectedSource === ScrapingSources.INSTAGRAM) {
			return (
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
												<Input
													placeholder="Enter Instagram username"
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
													placeholder="Enter scrap limit"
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
												<Input
													placeholder="Enter Instagram post link"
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
													placeholder="Enter scrap limit"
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
								Start Scraping
							</Button>
						</div>
					</form>
				</Form>
			);
		} else {
			return (
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleScrapingStart)}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="username"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Username</FormLabel>
									<FormControl>
										<Input
											placeholder={`Enter ${selectedSource} username`}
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
											placeholder="Enter scrap limit"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<div className="flex justify-end">
							<Button type="submit" loading={isScrapingPending}>
								Start Scraping
							</Button>
						</div>
					</form>
				</Form>
			);
		}
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Data Scraping" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
				{supportedScrapingSources.map((source, index) => (
					<Card
						key={index}
						className="cursor-pointer hover:shadow-lg transition-all duration-300"
						onClick={() => {
							setSelectedSource(source.source);
							setIsDialogOpen(true);
						}}
					>
						<CardHeader>
							<Image
								src={source.image}
								alt={source.label}
								width={50}
								height={50}
								className="mb-4"
							/>
							<CardTitle>{source.label}</CardTitle>
							<CardDescription>Scrape data from {source.label}</CardDescription>
						</CardHeader>
					</Card>
				))}
			</div>

			<ScrapingJobsTable />

			<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Start Scraping - {selectedSource}</DialogTitle>
						<DialogDescription>
							Configure your scraping options below.
						</DialogDescription>
					</DialogHeader>
					<div className="py-4">{renderScrapingForm()}</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
