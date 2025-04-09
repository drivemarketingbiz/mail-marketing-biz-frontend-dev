"use client";

import { KPICard } from "@/components/KPICard";
import { FaUsers } from "react-icons/fa";
import { MdOutlineGroups } from "react-icons/md";
import { HiOutlineMail } from "react-icons/hi";
import { TeamsTable } from "./_components/teamsTable";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { TeamStats } from "@/interfaces/team";

export default function Teams() {
	const { data: teamsStats, isFetching: isFetchingTeamsStats } = useApiQuery<
		Response<TeamStats>
	>(["teams-stats"], "/teams/stats");

	const KPIs = [
		{
			label: "Total Teams",
			value: teamsStats?.data.totalTeams ?? 0,
			change: null,
			icon: MdOutlineGroups,
		},
		{
			label: "Team Members",
			value: teamsStats?.data.totalMembers ?? 0,
			change: null,
			icon: FaUsers,
		},
		{
			label: "Pending Invitations",
			value: teamsStats?.data.totalPendingInvitations ?? 0,
			change: null,
			icon: HiOutlineMail,
		},
	];

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} loading={isFetchingTeamsStats} />
				))}
			</div>

			<TeamsTable />
		</div>
	);
}
