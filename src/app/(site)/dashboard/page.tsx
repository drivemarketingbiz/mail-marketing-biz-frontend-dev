import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { TbBuildingSkyscraper, TbMail } from "react-icons/tb";
import { RiContactsLine } from "react-icons/ri";
import { MdOutlineAttachEmail } from "react-icons/md";
import ScrapingJobsChart from "./_charts/scrappingJobsChart";
import DistributionChart from "./_charts/distributionChart";
import ContactsDistributionChart from "./_charts/contactsDistributionChart";
import { ContactsTable } from "@/app/(site)/dashboard/_components/contactsTable";

const KPIs = [
	{
		label: "Total Scraping Job",
		value: 19,
		change: 10,
		icon: TbBuildingSkyscraper,
	},
	{
		label: "Total Email Campaigns",
		value: 1,
		change: 78,
		icon: TbMail,
	},
	{
		label: "Total Contact List",
		value: 16,
		change: 100,
		icon: RiContactsLine,
	},
	{
		label: "Total Connected Mail",
		value: 10980,
		change: 100,
		icon: MdOutlineAttachEmail,
	},
];

export default function Dashboard() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Dashboard" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
				<div className="lg:col-span-2">
					<ScrapingJobsChart />
				</div>
				<DistributionChart />
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 w-full">
				<ContactsDistributionChart />
				<div className="lg:col-span-2">
					<ContactsTable />
				</div>
			</div>
		</div>
	);
}
