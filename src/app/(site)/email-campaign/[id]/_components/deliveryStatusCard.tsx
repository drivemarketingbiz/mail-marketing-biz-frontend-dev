import { CheckCircle2, XCircle, Clock, PhoneOff } from "lucide-react";

interface DeliveryStatusCardProps {
	title: string;
	value: number;
	total: number;
	icon: React.ElementType;
	variant?: "default" | "success" | "warning" | "error";
}

const DeliveryStatusCard = ({
	title,
	value,
	total,
	icon: Icon,
	variant = "default",
}: DeliveryStatusCardProps) => {
	// Calculate percentage and cap it at 100%
	const percentage = total
		? Math.min(100, Math.round((value / total) * 100))
		: 0;
	const variants = {
		default: "text-sky-500",
		success: "text-green-500",
		warning: "text-yellow-500",
		error: "text-red-500",
	};

	return (
		<div className="flex items-center gap-4 rounded-lg border p-4">
			<Icon className={`h-8 w-8 ${variants[variant]}`} />
			<div className="space-y-1">
				<p className="text-sm text-muted-foreground">{title}</p>
				<div className="flex items-baseline gap-2">
					<p className="text-2xl font-bold">{value}</p>
					<span className="text-sm text-muted-foreground">({percentage}%)</span>
				</div>
			</div>
		</div>
	);
};

export default DeliveryStatusCard;
