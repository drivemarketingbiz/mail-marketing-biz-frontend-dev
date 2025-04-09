"use client";

import PageHeader from "@/components/pageheader";
import ConnectedEmailsTable from "./_components/connectedEmailsTable";
import { KPICard } from "@/components/KPICard";
import { RiProgress8Fill } from "react-icons/ri";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Email } from "@/interfaces/email";

export default function ConnectEmail() {
	const {
		data: emailConnections,
		isFetching,
		refetch,
	} = useApiQuery<Response<Email[]>>(
		["email-connections"],
		"/email-connections"
	);

	const KPIs = [
		{
			label: "Total Connected Emails",
			value: emailConnections?.data?.length ?? 0,
			change: null,
			icon: RiProgress8Fill,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="Connect Email" />
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard key={index} kpi={kpi} loading={isFetching} />
				))}
			</div>

			<ConnectedEmailsTable
				emailConnections={emailConnections?.data ?? []}
				isLoading={isFetching}
				refetch={refetch}
			/>
		</div>
	);
}
