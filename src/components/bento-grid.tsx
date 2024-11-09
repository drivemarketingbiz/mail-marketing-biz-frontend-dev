import { cn } from "@/lib/utils";

export const BentoGrid = ({
	className,
	children,
}: {
	className?: string;
	children?: React.ReactNode;
}) => {
	return (
		<div
			className={cn("mx-auto grid grid-cols-1 gap-4 md:grid-cols-4", className)}
		>
			{children}
		</div>
	);
};

export const BentoGridItem = ({
	className,
	title,
	description,
	header,
	icon,
}: {
	className?: string;
	title?: string | React.ReactNode;
	description?: string | React.ReactNode;
	header?: React.ReactNode;
	icon?: React.ReactNode;
}) => {
	return (
		<div
			className={cn(
				"group/bento flex flex-col justify-between space-y-4 rounded-lg border text-primary bg-[#DEF4C6] p-4 shadow-none shadow-input transition duration-200",
				className
			)}
		>
			<div className="space-y-2 transition duration-200">
				{icon}
				<h3 className="text-xl font-semibold">{title}</h3>
				<p className="text-base font-normal">{description}</p>
			</div>
			{header}
		</div>
	);
};
