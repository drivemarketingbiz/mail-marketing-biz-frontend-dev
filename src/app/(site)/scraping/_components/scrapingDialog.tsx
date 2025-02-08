"use client";

import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { useApiMutation, useApiRefetch } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { LinkedInForm, linkedinFormSchema } from "./forms/linkedinForm";
import { InstagramForm, instagramFormSchema } from "./forms/instagramForm";
import { z } from "zod";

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
	const refetchScrapingJobs = useApiRefetch();

	const { mutate: startScraping, isPending: isScrapingPending } =
		useApiMutation("/scraping-jobs", "POST", {
			onSuccess: handleSuccess,
			onError: showErrorToast,
		});

	const {
		mutate: startBulkLinksScraping,
		isPending: isBulkLinksScrapingPending,
	} = useApiMutation("/scraping-jobs/linkedin/bulk-scrape", "POST", {
		onSuccess: handleSuccess,
		onError: showErrorToast,
	});

	const handleLinkedInSubmit = (values: z.infer<typeof linkedinFormSchema>) => {
		if (values.activeTab === "search") {
			const searchParts = [];

			if (values.jobTitles) {
				const titles = values.jobTitles.split(",").map((t) => `"${t.trim()}"`);
				searchParts.push(`(${titles.join(" OR ")})`);
			}

			if (values.companies) {
				const companies = values.companies
					.split(",")
					.map((c) => `"${c.trim()}"`);
				searchParts.push(`(${companies.join(" OR ")})`);
			}

			if (values.industries) {
				const industries = values.industries
					.split(",")
					.map((i) => `"${i.trim()}"`);
				searchParts.push(`(${industries.join(" OR ")})`);
			}

			if (values.locations) {
				const locations = values.locations
					.split(",")
					.map((l) => `"${l.trim()}"`);
				searchParts.push(`(${locations.join(" OR ")})`);
			}

			if (values.education) {
				const education = values.education
					.split(",")
					.map((e) => `"${e.trim()}"`);
				searchParts.push(`(${education.join(" OR ")})`);
			}

			startScraping({
				params: {},
				body: {
					method: "search",
					username: "LinkedIn",
					type: "linkedin",
					scrapLimit: values.scrapLimit,
					searchQuery: searchParts.join(" AND "),
					isContinuous: values.isContinuous,
					contactListId: values.contactListId,
					autoVerify: values.autoVerify,
				},
			});
		} else {
			const urls = values.linkedinUrls
				?.split(/[\n,]/)
				.map((url) => url.trim())
				.filter((url) => url.length > 0)
				.join("\n");

			startBulkLinksScraping({
				params: {},
				body: {
					urls,
					autoVerify: values.autoVerify,
				},
			});
		}
	};

	const handleInstagramSubmit = (
		values: z.infer<typeof instagramFormSchema>
	) => {
		startScraping({
			params: {},
			body: {
				type: "instagram",
				username: values.username,
				postLink: values.postLink,
				scrapLimit: values.scrapLimit,
				scrapeFollowers: values.scrapeFollowers,
				scrapeFollowing: values.scrapeFollowing,
				scrapeComments: values.scrapeComments,
				scrapeLikes: values.scrapeLikes,
				method: values.scrapingType,
				isContinuous: values.isContinuous,
				contactListId: values.contactListId,
				autoVerify: values.autoVerify,
				createUsernameList: values.createUsernameList,
			},
		});
	};

	function handleSuccess() {
		toast({
			title: "Scraping job started",
			description: `Started scraping ${selectedSource} data.`,
		});
		refetchScrapingJobs(["scraping-jobs"]);
		onOpenChange(false);
	}

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Start Collecting Emails</DialogTitle>
					<DialogDescription>
						Start collecting emails from{" "}
						{selectedSource === "instagram" ? "Instagram" : "LinkedIn"}
					</DialogDescription>
				</DialogHeader>

				{selectedSource === "instagram" ? (
					<InstagramForm
						onSubmit={handleInstagramSubmit}
						isLoading={isScrapingPending}
					/>
				) : (
					<LinkedInForm
						onSubmit={handleLinkedInSubmit}
						isLoading={isScrapingPending || isBulkLinksScrapingPending}
					/>
				)}
			</DialogContent>
		</Dialog>
	);
}
