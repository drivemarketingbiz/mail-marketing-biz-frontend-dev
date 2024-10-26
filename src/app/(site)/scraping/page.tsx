"use client";

import { useState } from "react";
import Image from "next/image";
import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll, MdPendingActions } from "react-icons/md";
import { RiCloseCircleLine, RiProgress8Fill } from "react-icons/ri";
import ScrapingJobsTable from "./_components/scrapingJobsTable";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { ScrapingSources } from "@/enums";
import ScrapingDialog from "./_components/scrapingDialog";
import { cn } from "@/lib/utils";
import { Response } from "@/interfaces/response";
import { useApiQuery } from "@/hooks/useApi";

const supportedScrapingSources = [
	{
		label: "Instagram",
		source: ScrapingSources.INSTAGRAM,
		image: "/images/social-icons/instagram.svg",
		comingSoon: false,
	},
	{
		label: "TikTok",
		source: ScrapingSources.TIKTOK,
		image: "/images/social-icons/tiktok.svg",
		comingSoon: false,
	},
	{
		label: "X (Twitter)",
		source: ScrapingSources.TWITTER,
		image: "/images/social-icons/twitter.svg",
		comingSoon: true,
	},
];

interface ScrapingJobsStats {
	completedJobs: {
		change: number;
		count: number;
	};
	failedJobs: {
		change: number;
		count: number;
	};
	inProgressJobs: {
		change: number;
		count: number;
	};
	totalJobs: {
		change: number;
		count: number;
	};
}

export default function Scraping() {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [selectedSource, setSelectedSource] = useState<string | null>(null);

	const { data: scrapingJobsStats, isFetching: isFetchingScrapingJobsStats } =
		useApiQuery<Response<ScrapingJobsStats>>(
			["scraping-jobs-stats"],
			"/scraping-jobs/stats"
		);

	const KPIs = [
		{
			label: "Total Scrapping Jobs",
			value: scrapingJobsStats?.data.totalJobs.count || 0,
			change: scrapingJobsStats?.data.totalJobs.change || 0,
			icon: RiProgress8Fill,
		},
		{
			label: "Scrapping Jobs In Progress",
			value: scrapingJobsStats?.data.inProgressJobs.count || 0,
			change: scrapingJobsStats?.data.inProgressJobs.change || 0,
			icon: MdPendingActions,
		},
		{
			label: "Completed Scrapping Jobs",
			value: scrapingJobsStats?.data.completedJobs.count || 0,
			change: scrapingJobsStats?.data.completedJobs.change || 0,
			icon: MdDoneAll,
		},
		{
			label: "Failed Scrapping Jobs",
			value: scrapingJobsStats?.data.failedJobs.count || 0,
			change: scrapingJobsStats?.data.failedJobs.change || 0,
			icon: RiCloseCircleLine,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Data Scraping" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard
						kpi={kpi}
						key={index}
						loading={isFetchingScrapingJobsStats}
					/>
				))}
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
				{supportedScrapingSources.map((source, index) => (
					<Card
						key={index}
						className={cn(
							"cursor-pointer hover:shadow-lg transition-all duration-300",
							source.comingSoon && "opacity-50 cursor-not-allowed"
						)}
						onClick={() => {
							if (!source.comingSoon) {
								setSelectedSource(source.source);
								setIsDialogOpen(true);
							}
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
							<CardDescription>
								{source.comingSoon
									? "Coming Soon"
									: `Scrape data from ${source.label}`}
							</CardDescription>
						</CardHeader>
					</Card>
				))}
			</div>

			<ScrapingJobsTable />

			<ScrapingDialog
				isOpen={isDialogOpen}
				onOpenChange={setIsDialogOpen}
				selectedSource={selectedSource}
			/>
		</div>
	);
}
