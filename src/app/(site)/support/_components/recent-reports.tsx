"use client";

import { useState } from "react";
import { Clock, Bug, FileText, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiQuery } from "@/hooks/useApi";
import { TicketStatus, TicketSeverity, type Ticket } from "@/interfaces/ticket";
import { Response } from "@/interfaces/response";
import TicketDetailModal from "./ticket-detail-modal";

const getStatusBadge = (status: string) => {
	const statusConfig = {
		[TicketStatus.OPEN]: {
			label: "Open",
			variant: "secondary",
			className: "bg-blue-100 text-blue-700",
		},
		[TicketStatus.IN_PROGRESS]: {
			label: "In Progress",
			variant: "secondary",
			className: "bg-purple-100 text-purple-700",
		},
		[TicketStatus.RESOLVED]: {
			label: "Resolved",
			variant: "secondary",
			className: "bg-green-100 text-green-700",
		},
		[TicketStatus.CLOSED]: {
			label: "Closed",
			variant: "secondary",
			className: "bg-gray-100 text-gray-700",
		},
		[TicketStatus.IGNORED]: {
			label: "Ignored",
			variant: "secondary",
			className: "bg-red-100 text-red-700",
		},
	};

	const config =
		statusConfig[status as keyof typeof statusConfig] ||
		statusConfig[TicketStatus.OPEN];

	return (
		<Badge
			variant={config.variant as any}
			className={`text-xs px-2 py-0.5 ${config.className}`}
		>
			{config.label}
		</Badge>
	);
};

const getPriorityBadge = (severity: string) => {
	const priorityConfig = {
		[TicketSeverity.LOW]: {
			label: "Low",
			className: "bg-gray-100 text-gray-700",
		},
		[TicketSeverity.MEDIUM]: {
			label: "Medium",
			className: "bg-orange-100 text-orange-700",
		},
		[TicketSeverity.HIGH]: {
			label: "High",
			className: "bg-red-100 text-red-700",
		},
		[TicketSeverity.CRITICAL]: {
			label: "Critical",
			className: "bg-red-100 text-red-700",
		},
	};

	const config =
		priorityConfig[severity as keyof typeof priorityConfig] ||
		priorityConfig[TicketSeverity.LOW];

	return (
		<Badge
			variant="outline"
			className={`text-xs px-2 py-0.5 ${config.className}`}
		>
			{config.label}
		</Badge>
	);
};

const formatRelativeTime = (date: Date) => {
	const now = new Date();
	const diffInMinutes = Math.floor(
		(now.getTime() - new Date(date).getTime()) / (1000 * 60)
	);

	if (diffInMinutes < 60) {
		return `${diffInMinutes}m ago`;
	} else if (diffInMinutes < 1440) {
		const hours = Math.floor(diffInMinutes / 60);
		return `${hours}h ago`;
	} else {
		const days = Math.floor(diffInMinutes / 1440);
		return `${days}d ago`;
	}
};

const getStatusUpdate = (ticket: any) => {
	if (ticket.resolvedAt && ticket.resolutionNotes) {
		return `Resolved: ${ticket.resolutionNotes}`;
	}
	if (ticket.status === TicketStatus.IN_PROGRESS) {
		return "Currently being investigated by our support team";
	}
	if (ticket.status === TicketStatus.OPEN) {
		return "Ticket received and queued for review";
	}
	if (ticket.comments && ticket.comments.length > 0) {
		const lastComment = ticket.comments[ticket.comments.length - 1];
		return lastComment.content;
	}
	return "No updates available";
};

export default function RecentReports() {
	const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
	const [isTicketDetailOpen, setIsTicketDetailOpen] = useState(false);

	const buildQueryString = (filters: { limit: number; offset: number }) => {
		const params = new URLSearchParams();
		params.append("limit", filters.limit.toString());
		params.append("offset", filters.offset.toString());
		return `?${params.toString()}`;
	};

	const { data: ticketsData, isLoading: isLoadingTickets } = useApiQuery<
		Response<{ tickets: Ticket[]; total: number }>
	>(
		["tickets", JSON.stringify({ limit: 5, offset: 0 })],
		`/tickets${buildQueryString({ limit: 5, offset: 0 })}`,
		{
			refetchOnWindowFocus: false,
		}
	);

	const tickets = ticketsData?.data?.tickets || [];

	const handleTicketClick = (ticketId: string) => {
		setSelectedTicketId(ticketId);
		setIsTicketDetailOpen(true);
	};

	if (isLoadingTickets) {
		return (
			<Card>
				<CardHeader className="pb-4">
					<CardTitle className="flex items-center gap-2">
						<User className="h-5 w-5 text-primary" />
						<span>Your Recent Reports</span>
					</CardTitle>
					<p className="text-sm text-muted-foreground">
						Your submitted tickets and bug reports
					</p>
				</CardHeader>
				<CardContent className="space-y-3">
					{[...Array(3)].map((_, i) => (
						<Skeleton key={i} className="h-24 w-full" />
					))}
				</CardContent>
			</Card>
		);
	}

	if (tickets.length === 0) {
		return (
			<Card>
				<CardHeader className="pb-4">
					<CardTitle className="flex items-center gap-2">
						<User className="h-5 w-5 text-primary" />
						<span>Your Recent Reports</span>
					</CardTitle>
					<p className="text-sm text-muted-foreground">
						Your submitted tickets and bug reports
					</p>
				</CardHeader>
				<CardContent>
					<div className="text-center py-8">
						<FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
						<p className="text-sm text-muted-foreground mb-2">
							No reports submitted yet
						</p>
						<p className="text-xs text-muted-foreground">
							When you submit tickets or report bugs, they'll appear here
						</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<>
			<Card>
				<CardHeader className="pb-4">
					<CardTitle className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<User className="h-5 w-5 text-primary" />
							<span>Your Recent Reports</span>
						</div>
					</CardTitle>
					<p className="text-sm text-muted-foreground">
						Your submitted tickets and bug reports
					</p>
				</CardHeader>
				<CardContent className="space-y-3">
					{tickets.map((ticket) => (
						<div
							key={ticket.id}
							className="group p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-accent/50 transition-all duration-200 cursor-pointer"
							onClick={() => handleTicketClick(ticket.id)}
						>
							<div className="flex items-start gap-3">
								<div className="flex-shrink-0 p-1.5 rounded-md bg-muted">
									<Bug className="h-3.5 w-3.5 text-red-600" />
								</div>
								<div className="flex-1 min-w-0 space-y-1">
									<div className="flex items-start justify-between">
										<div className="flex-1 min-w-0">
											<h4 className="text-sm font-medium text-foreground line-clamp-1">
												{ticket.title}
											</h4>
											<p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
												{ticket.description}
											</p>
										</div>
									</div>

									<div className="flex items-center justify-between flex-wrap gap-2">
										<div className="flex items-center gap-2">
											{getStatusBadge(ticket.status)}
											{getPriorityBadge(ticket.severity)}
										</div>
										<div className="flex items-center gap-1 text-xs text-muted-foreground">
											<span className="font-mono text-xs">
												#{ticket.id.slice(-8)}
											</span>
											{ticket.occurrenceCount > 1 && (
												<Badge variant="secondary" className="text-xs ml-1">
													{ticket.occurrenceCount}x
												</Badge>
											)}
										</div>
									</div>

									<div className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded">
										<span className="font-medium">Latest update: </span>
										{getStatusUpdate(ticket)}
									</div>

									<div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
										<div className="flex items-center gap-1">
											<Clock className="h-3 w-3" />
											<span>
												Submitted {formatRelativeTime(ticket.createdAt)}
											</span>
										</div>
										{ticket.category && (
											<Badge variant="outline" className="text-xs">
												{ticket.category.replace(/_/g, " ").toLowerCase()}
											</Badge>
										)}
									</div>
								</div>
							</div>
						</div>
					))}
				</CardContent>
			</Card>

			<TicketDetailModal
				open={isTicketDetailOpen}
				onOpenChange={setIsTicketDetailOpen}
				ticketId={selectedTicketId}
			/>
		</>
	);
}
