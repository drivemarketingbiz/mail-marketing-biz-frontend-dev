import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll } from "react-icons/md";
import { RiCloseCircleLine } from "react-icons/ri";
import { RiProgress8Fill } from "react-icons/ri";
import ScrapingJobsTable from "./_components/scrapingJobsTable";
import { MdPendingActions } from "react-icons/md";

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

export default function Scraping() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Data Scrapping" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<ScrapingJobsTable />
		</div>
	);
}
