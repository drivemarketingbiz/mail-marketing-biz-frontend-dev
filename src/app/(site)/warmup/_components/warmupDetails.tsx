"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { WarmupConfig } from "@/interfaces/warmup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface WarmupDetailsProps {
	id: string;
}

export default function WarmupDetails({ id }: WarmupDetailsProps) {
	const { data: config, isLoading: isLoadingConfig } = useApiQuery<
		Response<WarmupConfig>
	>(["warmup-config", id], `/warmup/${id}`);

	if (isLoadingConfig) {
		return <div>Loading...</div>;
	}

	if (!config?.data) {
		return <div>Failed to load warmup details</div>;
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Link href="/warmup">
						<Button variant="ghost" size="icon">
							<ArrowLeft className="h-4 w-4" />
						</Button>
					</Link>
					<h1 className="text-2xl font-bold">{config.data.name}</h1>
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
		</div>
	);
}
