"use client";

import { useState } from "react";
import {
	Clock,
	Bug,
	User,
	X,
	AlertTriangle,
	CheckCircle,
	Circle,
	XCircle,
	MessageSquare,
	Calendar,
	GitBranch,
	FileText,
	Activity,
} from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
	TicketStatus,
	TicketSeverity,
	type Ticket,
	type TicketComment,
} from "@/interfaces/ticket";
import { Response } from "@/interfaces/response";

interface TicketDetailModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	ticketId: string | null;
}

interface TimelineEvent {
	id: string;
	type: "created" | "status_change" | "comment" | "resolved";
	title: string;
	description: string;
	timestamp: Date;
	author?: string;
	icon: React.ElementType;
	color: string;
}

const getStatusBadge = (status: string) => {
	const statusConfig = {
		[TicketStatus.OPEN]: {
			label: "Open",
			className: "bg-blue-50 text-blue-700 border-blue-200",
			icon: Circle,
		},
		[TicketStatus.IN_PROGRESS]: {
			label: "In Progress",
			className: "bg-yellow-50 text-yellow-700 border-yellow-200",
			icon: AlertTriangle,
		},
		[TicketStatus.RESOLVED]: {
			label: "Resolved",
			className: "bg-green-50 text-green-700 border-green-200",
			icon: CheckCircle,
		},
		[TicketStatus.CLOSED]: {
			label: "Closed",
			className: "bg-gray-50 text-gray-700 border-gray-200",
			icon: XCircle,
		},
		[TicketStatus.IGNORED]: {
			label: "Ignored",
			className: "bg-red-50 text-red-700 border-red-200",
			icon: XCircle,
		},
	};

	const config =
		statusConfig[status as keyof typeof statusConfig] ||
		statusConfig[TicketStatus.OPEN];
	const IconComponent = config.icon;

	return (
		<Badge
			className={`text-xs px-3 py-1 flex items-center gap-1.5 border ${config.className}`}
		>
			<IconComponent className="h-3 w-3" />
			{config.label}
		</Badge>
	);
};

const getPriorityBadge = (severity: string) => {
	const priorityConfig = {
		[TicketSeverity.LOW]: {
			label: "Low",
			className: "bg-gray-50 text-gray-600 border-gray-200",
		},
		[TicketSeverity.MEDIUM]: {
			label: "Medium",
			className: "bg-orange-50 text-orange-600 border-orange-200",
		},
		[TicketSeverity.HIGH]: {
			label: "High",
			className: "bg-red-50 text-red-600 border-red-200",
		},
		[TicketSeverity.CRITICAL]: {
			label: "Critical",
			className: "bg-red-100 text-red-700 border-red-300 font-medium",
		},
	};

	const config =
		priorityConfig[severity as keyof typeof priorityConfig] ||
		priorityConfig[TicketSeverity.LOW];

	return (
		<Badge className={`text-xs px-3 py-1 border ${config.className}`}>
			{config.label}
		</Badge>
	);
};

const formatDateTime = (date: Date) => {
	return new Date(date).toLocaleString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
};

const formatRelativeTime = (date: Date) => {
	const now = new Date();
	const diff = now.getTime() - new Date(date).getTime();
	const minutes = Math.floor(diff / 60000);
	const hours = Math.floor(diff / 3600000);
	const days = Math.floor(diff / 86400000);

	if (minutes < 60) return `${minutes}m ago`;
	if (hours < 24) return `${hours}h ago`;
	return `${days}d ago`;
};

const Timeline = ({ events }: { events: TimelineEvent[] }) => {
	return (
		<div className="space-y-6">
			{events.map((event, index) => (
				<div key={event.id} className="relative flex items-start">
					{/* Timeline line */}
					{index !== events.length - 1 && (
						<div className="absolute left-4 top-8 w-px h-10 bg-gray-200" />
					)}

					{/* Timeline node */}
					<div
						className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-background border-2 ${event.color} flex-shrink-0`}
					>
						<event.icon className="h-3.5 w-3.5" />
					</div>

					{/* Event content */}
					<div className="flex-1 ml-4">
						<div className="bg-background border border-gray-100 rounded-lg p-4">
							<div className="flex items-center justify-between mb-2">
								<h4 className="font-medium text-sm text-gray-900">
									{event.title}
								</h4>
								<span className="text-xs text-gray-500">
									{formatRelativeTime(event.timestamp)}
								</span>
							</div>
							<p className="text-sm text-gray-600 leading-relaxed mb-2">
								{event.description}
							</p>
							{event.author && (
								<div className="flex items-center gap-1">
									<User className="h-3 w-3 text-gray-400" />
									<span className="text-xs text-gray-500">{event.author}</span>
								</div>
							)}
						</div>
					</div>
				</div>
			))}
		</div>
	);
};

export default function TicketDetailModal({
	open,
	onOpenChange,
	ticketId,
}: TicketDetailModalProps) {
	const [newComment, setNewComment] = useState("");
	const { toast } = useToast();
	const queryClient = useQueryClient();

	const { data: ticketData, isLoading } = useApiQuery<Response<Ticket>>(
		["ticket", ticketId ?? ""],
		`/tickets/${ticketId!}`,
		{
			enabled: !!ticketId && open,
			refetchOnWindowFocus: false,
		}
	);

	const { mutate: addComment, isPending: isAddingComment } = useApiMutation<
		Response<TicketComment>,
		{ content: string },
		{}
	>(`/tickets/${ticketId}/comments`, "POST", {
		onSuccess: () => {
			toast({
				title: "Success",
				description: "Comment added successfully",
			});
			setNewComment("");
			queryClient.invalidateQueries({ queryKey: ["ticket", ticketId] });
		},
		onError: (error) => {
			toast({
				title: "Error",
				description: `Failed to add comment: ${
					error.response?.data?.meta?.errors?.[0] || error.message
				}`,
				variant: "destructive",
			});
		},
	});

	const ticket = ticketData?.data;

	const timelineEvents: TimelineEvent[] = ticket
		? [
				{
					id: "created",
					type: "created" as const,
					title: "Ticket Created",
					description: `New ${ticket.severity.toLowerCase()} priority ticket was created`,
					timestamp: ticket.createdAt,
					icon: Bug,
					color: "border-blue-200 text-blue-600",
				},
				// Remove comments from timeline - they'll be shown in dedicated comments section
				...(ticket.resolvedAt
					? [
							{
								id: "resolved",
								type: "resolved" as const,
								title: "Ticket Resolved",
								description:
									ticket.resolutionNotes ||
									"Ticket has been marked as resolved",
								timestamp: ticket.resolvedAt,
								author: ticket.resolvedBy,
								icon: CheckCircle,
								color: "border-emerald-200 text-emerald-600",
							} as TimelineEvent,
					  ]
					: []),
		  ].sort(
				(a, b) =>
					new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
		  )
		: [];

	const handleAddComment = () => {
		if (!newComment.trim() || !ticketId) return;

		addComment({
			params: {},
			body: { content: newComment.trim() },
		});
	};

	if (!open || !ticketId) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-5xl p-0">
				{/* Header */}
				<div className="border-b bg-background">
					<DialogHeader className="p-6 pb-4">
						<div className="flex items-start justify-between">
							<div className="flex-1">
								<div className="flex items-center gap-3 mb-3">
									<div className="p-2 bg-red-50 border border-red-200 rounded-lg">
										<Bug className="h-5 w-5 text-red-600" />
									</div>
									<div>
										<DialogTitle className="text-lg font-semibold text-gray-900">
											{isLoading
												? "Loading..."
												: ticket?.title || "Ticket Details"}
										</DialogTitle>
										<DialogDescription className="text-sm text-gray-600 mt-1">
											Ticket #{ticketId?.slice(-8)} • Created{" "}
											{ticket && formatDateTime(ticket.createdAt)}
										</DialogDescription>
									</div>
								</div>

								{ticket && (
									<div className="flex items-center gap-3">
										{getStatusBadge(ticket.status)}
										{getPriorityBadge(ticket.severity)}
										{ticket.occurrenceCount > 1 && (
											<Badge variant="secondary" className="text-xs">
												{ticket.occurrenceCount}x occurrences
											</Badge>
										)}
									</div>
								)}
							</div>
						</div>
					</DialogHeader>
				</div>

				{/* Content */}
				<div className="flex h-full">
					{/* Left Panel - Details */}
					<div className="flex-1 border-r">
						<ScrollArea className="h-full">
							{isLoading ? (
								<div className="p-6 space-y-4">
									<div className="h-4 bg-gray-200 rounded animate-pulse" />
									<div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
									<div className="h-20 bg-gray-200 rounded animate-pulse" />
								</div>
							) : ticket ? (
								<div className="p-6 space-y-6">
									{/* Description */}
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<FileText className="h-4 w-4 text-gray-500" />
											<h3 className="font-medium text-gray-900">Description</h3>
										</div>
										<div className="bg-gray-50 border rounded-lg p-4">
											<p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
												{ticket.description}
											</p>
										</div>
									</div>

									{/* Ticket Information */}
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<Calendar className="h-4 w-4 text-gray-500" />
											<h3 className="font-medium text-gray-900">Information</h3>
										</div>
										<div className="bg-background border rounded-lg p-4">
											<div className="grid grid-cols-2 gap-4 text-sm">
												<div>
													<span className="text-gray-500">Created:</span>
													<p className="font-medium text-gray-900">
														{formatDateTime(ticket.createdAt)}
													</p>
												</div>
												<div>
													<span className="text-gray-500">Last Updated:</span>
													<p className="font-medium text-gray-900">
														{formatDateTime(ticket.updatedAt)}
													</p>
												</div>
												{ticket.resolvedAt && (
													<div>
														<span className="text-gray-500">Resolved:</span>
														<p className="font-medium text-gray-900">
															{formatDateTime(ticket.resolvedAt)}
														</p>
													</div>
												)}
												{ticket.resolvedBy && (
													<div>
														<span className="text-gray-500">Resolved By:</span>
														<p className="font-medium text-gray-900">
															{ticket.resolvedBy}
														</p>
													</div>
												)}
											</div>
										</div>
									</div>

									{/* Resolution Notes */}
									{ticket.resolutionNotes && (
										<div className="space-y-3">
											<div className="flex items-center gap-2">
												<CheckCircle className="h-4 w-4 text-green-600" />
												<h3 className="font-medium text-gray-900">
													Resolution Notes
												</h3>
											</div>
											<div className="bg-green-50 border border-green-200 rounded-lg p-4">
												<p className="text-green-800 text-sm leading-relaxed">
													{ticket.resolutionNotes}
												</p>
											</div>
										</div>
									)}

									{/* Comments Section */}
									{ticket.comments && ticket.comments.length > 0 && (
										<div className="space-y-3">
											<div className="flex items-center gap-2">
												<MessageSquare className="h-4 w-4 text-gray-500" />
												<h3 className="font-medium text-gray-900">
													Conversation ({ticket.comments.length})
												</h3>
											</div>
											<div className="space-y-3 max-h-64 overflow-y-auto">
												{ticket.comments
													.sort(
														(a, b) =>
															new Date(a.createdAt).getTime() -
															new Date(b.createdAt).getTime()
													)
													.map((comment) => (
														<div
															key={comment.id}
															className={`p-3 rounded-lg border ${
																comment.isSystem
																	? "bg-purple-50 border-purple-200"
																	: comment.authorId === ticket.userId
																	? "bg-blue-50 border-blue-200 ml-8"
																	: "bg-gray-50 border-gray-200 mr-8"
															}`}
														>
															<div className="flex items-center gap-2 mb-1">
																<span className="font-medium text-xs">
																	{comment.isSystem
																		? "System"
																		: comment.authorId === ticket.userId
																		? "You"
																		: comment.authorName || "Support Team"}
																</span>
																{comment.isSystem && (
																	<span className="bg-purple-100 text-purple-700 text-xs px-2 py-0.5 rounded">
																		System
																	</span>
																)}
																{comment.authorId === ticket.userId && (
																	<span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">
																		You
																	</span>
																)}
																{comment.authorId &&
																	comment.authorId !== ticket.userId &&
																	!comment.isSystem && (
																		<span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">
																			Support
																		</span>
																	)}
																<span className="text-xs text-gray-500">
																	{formatDateTime(new Date(comment.createdAt))}
																</span>
															</div>
															<p className="text-sm leading-relaxed">
																{comment.content}
															</p>
														</div>
													))}
											</div>
										</div>
									)}

									{/* Add Comment */}
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<MessageSquare className="h-4 w-4 text-gray-500" />
											<h3 className="font-medium text-gray-900">Add Comment</h3>
										</div>
										<div className="space-y-3">
											<Textarea
												placeholder="Add a comment or update..."
												value={newComment}
												onChange={(e) => setNewComment(e.target.value)}
												className="min-h-[80px] resize-none"
											/>
											<div className="flex justify-end">
												<Button
													onClick={handleAddComment}
													disabled={!newComment.trim() || isAddingComment}
													size="sm"
												>
													{isAddingComment ? "Adding..." : "Add Comment"}
												</Button>
											</div>
										</div>
									</div>
								</div>
							) : (
								<div className="flex items-center justify-center h-full">
									<div className="text-center">
										<Bug className="h-8 w-8 text-gray-400 mx-auto mb-3" />
										<p className="text-sm text-gray-500">Ticket not found</p>
									</div>
								</div>
							)}
						</ScrollArea>
					</div>

					{/* Right Panel - Timeline */}
					<div className="w-80 bg-gray-50">
						<ScrollArea className="h-full">
							<div className="p-6">
								<div className="flex items-center gap-2 mb-6">
									<GitBranch className="h-4 w-4 text-gray-500" />
									<h3 className="font-medium text-gray-900">
										Activity Timeline
									</h3>
								</div>

								{timelineEvents.length > 0 ? (
									<Timeline events={timelineEvents} />
								) : (
									<div className="text-center py-8">
										<Clock className="h-6 w-6 text-gray-400 mx-auto mb-2" />
										<p className="text-sm text-gray-500">No activity yet</p>
									</div>
								)}
							</div>
						</ScrollArea>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
