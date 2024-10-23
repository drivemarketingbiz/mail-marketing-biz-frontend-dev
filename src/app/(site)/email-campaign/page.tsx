import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdDoneAll } from "react-icons/md";
import { RiCloseCircleLine } from "react-icons/ri";
import { MdOutlineSchedule } from "react-icons/md";
import { RiProgress8Fill } from "react-icons/ri";
import CampaignsTable from "./_components/campaignsTable";

const KPIs = [
	{
		label: "Total campaigns",
		value: 3,
		change: 70,
		icon: RiProgress8Fill,
	},
	{
		label: "Scheduled Campaign",
		value: 0,
		change: 0,
		icon: MdOutlineSchedule,
	},
	{
		label: "Completed Campaign",
		value: 3,
		change: 100,
		icon: MdDoneAll,
	},
	{
		label: "Failed Campaign",
		value: 0,
		change: 0,
		icon: RiCloseCircleLine,
	},
];

export default function EmailCampaign() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Email Campaign" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<CampaignsTable />
		</div>
	);
}
