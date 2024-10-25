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

export default function Scraping() {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [selectedSource, setSelectedSource] = useState<string | null>(null);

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

			<ScrapingDialog
				isOpen={isDialogOpen}
				onOpenChange={setIsDialogOpen}
				selectedSource={selectedSource}
			/>
		</div>
	);
}
