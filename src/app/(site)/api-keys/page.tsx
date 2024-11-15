"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { RiKey2Line } from "react-icons/ri";
import { MdOutlineAutoMode } from "react-icons/md";
import ApiKeysTable from "./_components/apiKeysTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { ApiKey } from "@/interfaces/api-key";

export default function ApiKeysPage() {
	const {
		data: apiKeys,
		isFetching,
		refetch,
	} = useApiQuery<Response<ApiKey[]>>(["api-keys"], "/api-keys");

	const KPIs = [
		{
			label: "Total API Keys",
			value: apiKeys?.data?.length || 0,
			change: null,
			icon: RiKey2Line,
		},
		{
			label: "Active Keys",
			value: apiKeys?.data?.filter((key) => key.isActive).length || 0,
			change: null,
			icon: MdOutlineAutoMode,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="API Keys" />

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<ApiKeysTable
				apiKeys={apiKeys?.data ?? []}
				isLoading={isFetching}
				refetch={refetch}
			/>
		</div>
	);
}
