import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload } from "./fileUpload";
import { SearchForm } from "./searchForm";
import { BulkLinksForm } from "./bulkLinksForm";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export const linkedinFormSchema = z
	.object({
		activeTab: z.enum(["search", "bulk-links", "csv-upload"]),
		jobTitles: z.string().optional(),
		companies: z.string().optional(),
		industries: z.string().optional(),
		locations: z.string().optional(),
		education: z.string().optional(),
		scrapLimit: z.string().optional(),
		linkedinUrls: z.string().optional(),
		csvFile: z.any().optional(),
		contactListId: z.string().optional(),
		isContinuous: z.boolean().default(false),
		autoVerify: z.boolean().default(false),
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

				const limit = parseInt(data.scrapLimit || "0");
				if (isNaN(limit) || limit <= 0) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: "Scrap limit must be greater than 0",
						path: ["scrapLimit"],
					});
				}

				if (data.isContinuous) {
					if (limit < 5 || limit > 1000) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: "Daily lead limit must be between 5 and 1000",
							path: ["scrapLimit"],
						});
					}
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

interface LinkedInFormProps {
	onSubmit: (values: z.infer<typeof linkedinFormSchema>) => void;
	isLoading: boolean;
}

export function LinkedInForm({ onSubmit, isLoading }: LinkedInFormProps) {
	const form = useForm<z.infer<typeof linkedinFormSchema>>({
		resolver: zodResolver(linkedinFormSchema),
		defaultValues: {
			activeTab: "search",
			jobTitles: "",
			companies: "",
			industries: "",
			locations: "",
			education: "",
			scrapLimit: "",
			linkedinUrls: "",
			csvFile: null,
		},
	});

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
				<Tabs
					defaultValue="search"
					onValueChange={(value) => form.setValue("activeTab", value as any)}
				>
					<TabsList className="grid w-full grid-cols-3 mb-4">
						<TabsTrigger value="search">Search</TabsTrigger>
						<TabsTrigger value="bulk-links">Bulk Links</TabsTrigger>
						<TabsTrigger value="csv-upload">CSV Upload</TabsTrigger>
					</TabsList>

					<TabsContent value="search">
						<SearchForm form={form} />
					</TabsContent>

					<TabsContent value="bulk-links">
						<BulkLinksForm form={form} />
					</TabsContent>

					<TabsContent value="csv-upload">
						<FileUpload form={form} />
					</TabsContent>
				</Tabs>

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
