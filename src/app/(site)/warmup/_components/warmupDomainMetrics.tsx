"use client";

import { DomainMetrics } from "@/interfaces/warmup";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

interface WarmupDomainMetricsProps {
	data: DomainMetrics[];
}

export default function WarmupDomainMetrics({
	data,
}: WarmupDomainMetricsProps) {
	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Domain</TableHead>
					<TableHead className="text-right">Delivery Rate</TableHead>
					<TableHead className="text-right">Open Rate</TableHead>
					<TableHead className="text-right">Reply Rate</TableHead>
					<TableHead className="text-right">Spam Score</TableHead>
					<TableHead className="text-right">Bounce Rate</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{data.map((metric) => (
					<TableRow key={metric.domain}>
						<TableCell className="font-medium">{metric.domain}</TableCell>
						<TableCell className="text-right">
							{(metric.deliveryRate * 100).toFixed(1)}%
						</TableCell>
						<TableCell className="text-right">
							{(metric.openRate * 100).toFixed(1)}%
						</TableCell>
						<TableCell className="text-right">
							{(metric.replyRate * 100).toFixed(1)}%
						</TableCell>
						<TableCell className="text-right">
							{metric.spamScore.toFixed(1)}
						</TableCell>
						<TableCell className="text-right">
							{(metric.bounceRate * 100).toFixed(1)}%
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
