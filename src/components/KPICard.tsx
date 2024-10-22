import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

export interface KPI {
	label: string;
	value: number;
	change: number;
	icon: React.ElementType;
}

interface KPICardProps {
	kpi: KPI;
	loading?: boolean;
}

export function KPICard({ kpi, loading }: KPICardProps) {
	const IconComponent = kpi.icon;

	return (
		<Card className="overflow-hidden">
			<CardContent loading={loading} className="p-6">
				<div className="flex items-center justify-between mb-4">
					<IconComponent className="text-primary w-6 h-6" />
					<span
						className={`text-sm font-medium px-2 py-1 rounded-full ${
							kpi.change > 0
								? "bg-green-100 text-green-800"
								: "bg-red-100 text-red-800"
						}`}
					>
						{kpi.change > 0 ? (
							<ArrowUpIcon className="inline h-4 w-4 mr-1" />
						) : (
							<ArrowDownIcon className="inline h-4 w-4 mr-1" />
						)}
						{Math.abs(kpi.change)}%
					</span>
				</div>
				<div className="space-y-1">
					<h2 className="text-2xl font-bold tracking-tight">
						{kpi.value.toLocaleString()}
					</h2>
					<p className="text-sm text-muted-foreground">{kpi.label}</p>
				</div>
			</CardContent>
		</Card>
	);
}
