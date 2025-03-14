"use client";

import { useParams, useRouter } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Team } from "@/interfaces/team";
import PageHeader from "@/components/pageheader";
import { Button } from "@/components/ui/button";
import { TeamMembersTable } from "../_components/teamMembersTable";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

export default function TeamMembers() {
	const params = useParams();
	const router = useRouter();
	const teamId = params.id as string;

	const { data: teamData, isFetching } = useApiQuery<Response<Team>>(
		["team", teamId],
		`/teams/${teamId}`
	);

	const team = teamData?.data;

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="flex items-center justify-between w-full">
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="icon"
						onClick={() => router.push(`/teams/${teamId}`)}
					>
						<ArrowLeft className="h-5 w-5" />
					</Button>
					<div>
						{isFetching ? (
							<Skeleton className="h-8 w-48" />
						) : (
							<PageHeader title={`${team?.name || "Team"} - Members`} />
						)}
					</div>
				</div>
			</div>

			<TeamMembersTable teamId={teamId} />
		</div>
	);
}
