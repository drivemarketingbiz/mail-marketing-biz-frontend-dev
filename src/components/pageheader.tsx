"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
	title: string;
	description?: string;
	children?: React.ReactNode;
	backButton?: boolean;
	className?: string;
}

const PageHeader = ({
	title,
	description,
	children,
	backButton = false,
	className,
}: PageHeaderProps) => {
	const router = useRouter();

	return (
		<div
			className={cn(
				"flex justify-between items-start w-full sm:items-center sm:flex-row flex-col",
				className
			)}
		>
			<div className="flex items-start gap-2">
				{backButton && (
					<Button onClick={() => router.back()} variant="link" size="sm">
						<ArrowLeft className="h-5 w-5" />
					</Button>
				)}
				<div className="flex items-start flex-col">
					<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
					{description && (
						<p className="text-lg font-medium text-muted-foreground mt-2">
							{description}
						</p>
					)}
				</div>
			</div>
			{children && <div className="mt-4 sm:mt-0 ml-auto">{children}</div>}
		</div>
	);
};

export default PageHeader;
