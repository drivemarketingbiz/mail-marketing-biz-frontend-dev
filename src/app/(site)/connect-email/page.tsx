import PageHeader from "@/components/pageheader";
import ConnectedEmailsTable from "./_components/connectedEmailsTable";
import { KPICard } from "@/components/KPICard";
import { RiProgress8Fill } from "react-icons/ri";

const KPIs = [
	{
		label: "Total Connected Emails",
		value: 3,
		change: 70,
		icon: RiProgress8Fill,
	},
];

export default function ConnectEmail() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Connect Email" />
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<ConnectedEmailsTable />
		</div>
	);
}
