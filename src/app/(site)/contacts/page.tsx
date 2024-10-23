import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { GoUnverified } from "react-icons/go";
import { RiProgress8Fill } from "react-icons/ri";
import ContactsTable from "./_components/contactsTable";
import { MdOutlineVerifiedUser } from "react-icons/md";

const KPIs = [
	{
		label: "Total contact list",
		value: 3,
		change: 70,
		icon: RiProgress8Fill,
	},
	{
		label: "Unverified Contacts",
		value: 0,
		change: 0,
		icon: GoUnverified,
	},
	{
		label: "Verified Contacts",
		value: 3,
		change: 100,
		icon: MdOutlineVerifiedUser,
	},
];

export default function Contacts() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Contacts" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<ContactsTable />
		</div>
	);
}
