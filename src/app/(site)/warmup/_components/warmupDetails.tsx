"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { WarmupConfig } from "@/interfaces/warmup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { KPICard } from "@/components/KPICard";
import { MdOutlineEmail, MdOpenInNew, MdReply } from "react-icons/md";
import { formatDate } from "@/lib/utils";

interface WarmupDetailsProps {
	id: string;
}

export default function WarmupDetails({ id }: WarmupDetailsProps) {
	const { data: config, isFetching: isLoadingConfig } = useApiQuery<
		Response<WarmupConfig>
	>(["warmup-config", id], `/warmup/${id}`);

	if (isLoadingConfig) {
		return <div>Loading...</div>;
	}

	if (!config?.data) {
		return <div>Failed to load warmup details</div>;
	}

	const warmupData = config.data.ditLeadData?.data?.warmingData;

	const KPIs = [
		{
			label: "Emails Sent Today",
			value: warmupData?.sentToday || 0,
			change: null,
			icon: MdOutlineEmail,
		},
		{
			label: "Total Opens",
			value: config.data.totalOpens || 0,
			change: null,
			icon: MdOpenInNew,
		},
		{
			label: "Total Replies",
			value: config.data.totalReplies || 0,
			change: null,
			icon: MdReply,
		},
		{
			label: "Daily Limit",
			value: warmupData?.dailyLimit || 0,
			change: null,
			icon: MdOutlineEmail,
		},
	];

	return (
		<div className="space-y-6 w-full">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Link href="/warmup">
						<Button variant="ghost" size="icon">
							<ArrowLeft className="h-4 w-4" />
						</Button>
					</Link>
					<h1 className="text-2xl font-bold">{config.data.fromEmail}</h1>
					<Badge
						variant={
							config.data.status === "completed"
								? "default"
								: config.data.status === "active"
								? "secondary"
								: config.data.status === "failed"
								? "destructive"
								: "outline"
						}
						className="capitalize"
					>
						{config.data.status.replace(/_/g, " ")}
					</Badge>
				</div>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				{KPIs.map((kpi, index) => (
					<KPICard kpi={kpi} key={index} />
				))}
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div className="space-y-4">
					<h2 className="text-xl font-semibold">Configuration Details</h2>
					<div className="bg-card rounded-lg p-4 space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div>
								<p className="text-sm text-muted-foreground">Starting Volume</p>
								<p className="font-medium">
									{config.data.startingVolume} emails/day
								</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Target Volume</p>
								<p className="font-medium">
									{config.data.targetVolume} emails/day
								</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Increase Rate</p>
								<p className="font-medium">{config.data.increasePercentage}%</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Current Volume</p>
								<p className="font-medium">
									{config.data.currentDailyVolume} emails/day
								</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Created At</p>
								<p className="font-medium">
									{formatDate(config.data.createdAt)}
								</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Last Updated</p>
								<p className="font-medium">
									{formatDate(config.data.updatedAt)}
								</p>
							</div>
						</div>
					</div>
				</div>

				<div className="space-y-4">
					<h2 className="text-xl font-semibold">Warmup Progress</h2>
					<div className="bg-card rounded-lg p-4 space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div>
								<p className="text-sm text-muted-foreground">
									Maximum Send Per Day
								</p>
								<p className="font-medium">
									{warmupData?.maximumSendPerDay || 0}
								</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Reply Rate</p>
								<p className="font-medium">{warmupData?.replyRate || 0}%</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Replies Needed</p>
								<p className="font-medium">{warmupData?.repliesNeeded || 0}</p>
							</div>
							<div>
								<p className="text-sm text-muted-foreground">
									Replies Received
								</p>
								<p className="font-medium">
									{warmupData?.repliesReceived || 0}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
