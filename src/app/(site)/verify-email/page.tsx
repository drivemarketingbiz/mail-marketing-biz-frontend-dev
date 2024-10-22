import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdOutlineVerifiedUser } from "react-icons/md";
import { RiCloseCircleLine, RiProgress1Line } from "react-icons/ri";
import { RiProgress8Fill } from "react-icons/ri";
import VerificationJobsTable from "./_components/verificationJobsTable";
import { Button } from "@/components/ui/button";

const KPIs = [
	{
		label: "Total Verification Jobs",
		value: 3,
		change: 70,
		icon: RiProgress8Fill,
	},
	{
		label: "Verification In Progress",
		value: 0,
		change: 0,
		icon: RiProgress1Line,
	},
	{
		label: "Verification Done",
		value: 3,
		change: 100,
		icon: MdOutlineVerifiedUser,
	},
	{
		label: "Verification Failed",
		value: 0,
		change: 0,
		icon: RiCloseCircleLine,
	},
];

export default function VerifyEmail() {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Verify Email" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full"></div>

			<VerificationJobsTable />
		</div>
	);
}
