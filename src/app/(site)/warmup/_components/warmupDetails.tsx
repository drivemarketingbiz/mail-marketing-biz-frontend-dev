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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ClipLoader } from "react-spinners";

interface WarmupDetailsProps {
	id: string;
}

export default function WarmupDetails({ id }: WarmupDetailsProps) {
	const { data: config, isFetching: isLoadingConfig } = useApiQuery<
		Response<WarmupConfig>
	>(["warmup-config", id], `/warmup/${id}`);

	const { data: warmupAnalytics, isFetching: isLoadingAnalytics } = useApiQuery<
		Response<{
			data: any[];
			summary: {
				sentToday: number;
				receivedToday: number;
				repliesReceived: number;
				repliesSent: number;
				pullFromSpam: number;
			};
		}>
	>(["warmup-analytics", id], `/warmup/${id}/analytics`);

	if (isLoadingConfig || isLoadingAnalytics) {
		return (
			<div className="h-[calc(100vh-10rem)] w-full flex items-center justify-center">
				<ClipLoader size={40} />
			</div>
		);
	}

	if (!config?.data) {
		return <div>Failed to load warmup details</div>;
	}

	const warmupData = config.data.ditLeadData?.data?.warmingData;

	const KPIs = [
		{
			label: "Emails Sent Today",
			value: warmupAnalytics?.data?.summary?.sentToday || 0,
			change: null,
			icon: MdOutlineEmail,
		},
		{
			label: "Replies Sent Today",
			value: warmupAnalytics?.data?.summary?.repliesSent || 0,
			change: null,
			icon: MdOpenInNew,
		},
		{
			label: "Replies Received Today",
			value: warmupAnalytics?.data?.summary?.repliesReceived || 0,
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
			</div>

			<div className="space-y-4">
				<h2 className="text-xl font-semibold">Analytics Summary</h2>
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
					<Card>
						<CardHeader className="pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">
								Today's Activity
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2">
							<div className="space-y-1">
								<div className="flex items-center justify-between text-sm">
									<span>Emails Sent</span>
									<span className="font-medium">
										{warmupAnalytics?.data?.summary?.sentToday || 0}
									</span>
								</div>
								<Progress
									value={
										warmupAnalytics?.data?.summary?.sentToday &&
										warmupData?.dailyLimit
											? (warmupAnalytics.data.summary.sentToday /
													warmupData.dailyLimit) *
											  100
											: 0
									}
								/>
							</div>

							<div className="space-y-1">
								<div className="flex items-center justify-between text-sm">
									<span>Emails Received</span>
									<span className="font-medium">
										{warmupAnalytics?.data?.summary?.receivedToday || 0}
									</span>
								</div>
								<Progress
									value={
										warmupAnalytics?.data?.summary?.receivedToday &&
										warmupData?.dailyLimit
											? (warmupAnalytics.data.summary.receivedToday /
													warmupData.dailyLimit) *
											  100
											: 0
									}
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">
								Replies Overview
							</CardTitle>
						</CardHeader>
						<CardContent className="space-y-2">
							<div className="space-y-1">
								<div className="flex items-center justify-between text-sm">
									<span>Replies Sent</span>
									<span className="font-medium">
										{warmupAnalytics?.data?.summary?.repliesSent || 0}
									</span>
								</div>
								<Progress
									value={
										warmupAnalytics?.data?.summary?.repliesSent &&
										warmupData?.dailyLimit
											? (warmupAnalytics.data.summary.repliesSent /
													warmupData.dailyLimit) *
											  100
											: 0
									}
								/>
							</div>

							<div className="space-y-1">
								<div className="flex items-center justify-between text-sm">
									<span>Replies Received</span>
									<span className="font-medium">
										{warmupAnalytics?.data?.summary?.repliesReceived || 0}
									</span>
								</div>
								<Progress
									value={
										warmupAnalytics?.data?.summary?.repliesReceived &&
										warmupData?.dailyLimit
											? (warmupAnalytics.data.summary.repliesReceived /
													warmupData.dailyLimit) *
											  100
											: 0
									}
								/>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">
								Spam Management
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex flex-col gap-2">
								<div className="flex items-center justify-between">
									<span className="text-sm">Pulled from Spam</span>
									<span className="text-2xl font-bold">
										{warmupAnalytics?.data?.summary?.pullFromSpam || 0}
									</span>
								</div>
								<p className="text-xs text-muted-foreground">
									Emails successfully rescued from spam folders
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
