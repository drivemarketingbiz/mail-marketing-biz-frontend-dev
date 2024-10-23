import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll } from "react-icons/md";
import { RiCloseCircleLine } from "react-icons/ri";
import { RiProgress8Fill } from "react-icons/ri";
import ScrapingJobsTable from "./_components/scrapingJobsTable";
import { MdPendingActions } from "react-icons/md";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import Image from "next/image";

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
		image: "/images/social-icons/instagram.svg",
	},
	{
		label: "TikTok",
		image: "/images/social-icons/tiktok.svg",
	},
	{
		label: "X (Twitter)",
		image: "/images/social-icons/twitter.svg",
	},
];

export default function Scraping() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Data Scrapping" />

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
		</div>
	);
}
