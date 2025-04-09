"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { MdOutlineVerifiedUser } from "react-icons/md";
import { RiCloseCircleLine, RiProgress1Line } from "react-icons/ri";
import { RiProgress8Fill } from "react-icons/ri";
import VerificationJobsTable from "./_components/verificationJobsTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { VerificationJob } from "@/interfaces/job";

export default function VerifyEmail() {
	const {
		data: verificationJobs,
		isFetching: isFetchingVerificationJobs,
		refetch: refetchVerificationJobs,
	} = useApiQuery<Response<VerificationJob[]>>(
		["verification-jobs"],
		"/verify-email/jobs"
	);

	const KPIs = [
		{
			label: "Total Contact Lists",
			value: verificationJobs?.data?.length || 0,
			change: null,
			icon: RiProgress8Fill,
		},
		{
			label: "Verification In Progress",
			value:
				verificationJobs?.data?.filter((job) => job.status === "in_progress")
					.length || 0,
			change: null,
			icon: RiProgress1Line,
		},
		{
			label: "Verification Done",
			value:
				verificationJobs?.data?.filter((job) => job.status === "completed")
					.length || 0,
			change: null,
			icon: MdOutlineVerifiedUser,
		},
		{
			label: "Verification Failed",
			value:
				verificationJobs?.data?.filter((job) => job.status === "failed")
					.length || 0,
			change: null,
			icon: RiCloseCircleLine,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Verify Contact Lists" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard key={index} kpi={kpi} loading={isFetchingVerificationJobs} />
				))}
			</div>

			<VerificationJobsTable
				jobs={verificationJobs?.data}
				isLoading={isFetchingVerificationJobs}
				refetch={refetchVerificationJobs}
			/>
		</div>
	);
}
