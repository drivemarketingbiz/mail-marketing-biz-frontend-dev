"use client";

import { Button } from "@/components/ui/button";
import { CalendarDays, List, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewType = "list" | "calendar" | "grid";

interface MeetingViewSwitcherProps {
	currentView: ViewType;
	onViewChange: (view: ViewType) => void;
	className?: string;
}

export function MeetingViewSwitcher({
	currentView,
	onViewChange,
	className,
}: MeetingViewSwitcherProps) {
	const views = [
		{
			id: "list" as ViewType,
			label: "List",
			icon: List,
			description: "View meetings in a detailed list format",
		},
		{
			id: "calendar" as ViewType,
			label: "Calendar",
			icon: CalendarDays,
			description: "View meetings in a calendar layout",
		},
		{
			id: "grid" as ViewType,
			label: "Grid",
			icon: LayoutGrid,
			description: "View meetings in a grid format",
		},
	];

	return (
		<div
			className={cn(
				"flex items-center gap-1 p-1 bg-primary/10 rounded-full",
				className
			)}
		>
			{views.map((view) => {
				const Icon = view.icon;
				const isActive = currentView === view.id;

				return (
					<Button
						key={view.id}
						variant={isActive ? "default" : "ghost"}
						size="sm"
						onClick={() => onViewChange(view.id)}
						className={cn(
							"relative gap-2 transition-all duration-200",
							isActive
								? "bg-background shadow-sm text-foreground"
								: "text-muted-foreground hover:text-foreground hover:bg-background/50"
						)}
						title={view.description}
					>
						<Icon className="h-4 w-4" />
						<span className="hidden sm:inline">{view.label}</span>
					</Button>
				);
			})}
		</div>
	);
}
