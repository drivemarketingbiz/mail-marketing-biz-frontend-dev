import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	Form,
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
	FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact } from "@/interfaces/job";
import {
	Select,
	SelectTrigger,
	SelectValue,
	SelectContent,
	SelectItem,
} from "@/components/ui/select";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";

const INSTAGRAM_USERNAME_PATTERN = /^[a-zA-Z0-9._]{1,30}$/;

export const instagramFormSchema = z
	.object({
		scrapingType: z.enum(["username", "post"]),
		username: z
			.string()
			.optional()
			.refine(
				(val) => !val || INSTAGRAM_USERNAME_PATTERN.test(val),
				"Please enter a valid Instagram username (letters, numbers, periods, and underscores only)"
			),
		postLink: z.string().optional(),
		scrapLimit: z.string(),
		scrapeFollowers: z.boolean().default(false),
		scrapeFollowing: z.boolean().default(false),
		scrapeComments: z.boolean().default(false),
		scrapeLikes: z.boolean().default(false),
		contactListId: z.string().optional(),
		isContinuous: z.boolean().default(false),
		autoVerify: z.boolean().default(false),
		createUsernameList: z.boolean().default(false),
	})
	.superRefine((data, ctx) => {
		if (data.scrapingType === "username" && !data.username) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Username is required",
				path: ["username"],
			});
		}

		if (data.scrapingType === "post" && !data.postLink) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Post link is required",
				path: ["postLink"],
			});
		}

		if (
			data.scrapingType === "username" &&
			!data.scrapeFollowers &&
			!data.scrapeFollowing
		) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "You must select at least one option (Followers or Following)",
				path: ["scrapeFollowers"],
			});
		}

		if (
			data.scrapingType === "post" &&
			!data.scrapeComments &&
			!data.scrapeLikes
		) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "You must select at least one option (Comments or Likes)",
				path: ["scrapeComments"],
			});
		}

		const limit = parseInt(data.scrapLimit || "0");
		if (isNaN(limit) || limit <= 0) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Scrap limit must be greater than 0",
				path: ["scrapLimit"],
			});
		}

		if (data.isContinuous && (limit < 5 || limit > 1000)) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Daily lead limit must be between 5 and 1000",
				path: ["scrapLimit"],
			});
		}
	});

interface InstagramFormProps {
	onSubmit: (values: z.infer<typeof instagramFormSchema>) => void;
	isLoading: boolean;
}

export function InstagramForm({ onSubmit, isLoading }: InstagramFormProps) {
	const form = useForm<z.infer<typeof instagramFormSchema>>({
		resolver: zodResolver(instagramFormSchema),
		defaultValues: {
			scrapingType: "username",
			username: "",
			postLink: "",
			scrapLimit: "",
			scrapeFollowers: false,
			scrapeFollowing: false,
			scrapeComments: false,
			scrapeLikes: false,
			contactListId: "",
			isContinuous: false,
			autoVerify: false,
			createUsernameList: false,
		},
	});

	const isContinuous = form.watch("isContinuous");
	const contactLists = useApiQuery<Response<Contact[]>>(
		["contact-lists"],
		"/contacts"
	);

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
						<div className="flex space-x-4">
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
						<div className="flex space-x-4">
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

				<FormField
					control={form.control}
					name="isContinuous"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
							<div className="space-y-0.5">
								<FormLabel className="text-base">Continuous Scraping</FormLabel>
								<FormDescription>
									Automatically scrape new profiles periodically
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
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
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
								>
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

				<FormField
					control={form.control}
					name="createUsernameList"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
							<div className="space-y-0.5">
								<FormLabel className="text-base">
									Create Username List
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<HelpCircle className="w-4 h-4 inline-block ml-2" />
											</TooltipTrigger>
											<TooltipContent className="max-w-[300px]">
												<p>
													When enabled, we'll create a separate list of all
													Instagram usernames found, regardless of whether we
													find their email addresses. This can be useful for
													future marketing campaigns or follow-up scraping
													attempts.
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</FormLabel>
								<FormDescription>
									Create a list of all usernames found during scraping
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="autoVerify"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
							<div className="space-y-0.5">
								<FormLabel className="text-base">
									Auto Verify Emails
									<TooltipProvider>
										<Tooltip>
											<TooltipTrigger asChild>
												<HelpCircle className="w-4 h-4 inline-block ml-2" />
											</TooltipTrigger>
											<TooltipContent className="max-w-[300px]">
												<p>
													When enabled, emails will be automatically verified as
													they are collected. This helps ensure email validity
													but will consume verification credits. Verification
													can also be done later manually.
												</p>
											</TooltipContent>
										</Tooltip>
									</TooltipProvider>
								</FormLabel>
								<FormDescription>
									Automatically verify emails as they are collected
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<div className="flex justify-end">
					<Button type="submit" loading={isLoading}>
						Start Collecting
					</Button>
				</div>
			</form>
		</Form>
	);
}
