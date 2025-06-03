"use client";

import React, { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
	Ticket,
	TicketStatus,
	TicketSeverity,
	TicketCategory,
	TicketType,
} from "@/interfaces/ticket";
import {
	User,
	Settings,
	Calendar,
	Hash,
	AlertTriangle,
	Tag,
	Globe,
	MessageSquare,
	Mail,
	UserCircle,
} from "lucide-react";
import { format } from "date-fns";

interface TicketDetailsModalProps {
	ticket: Ticket | null;
	isOpen: boolean;
	onClose: () => void;
	onAddComment?: (content: string) => void;
	isAddingComment?: boolean;
}

export default function TicketDetailsModal({
	ticket,
	isOpen,
	onClose,
	onAddComment,
	isAddingComment,
}: TicketDetailsModalProps) {
	const [newComment, setNewComment] = useState("");

	if (!ticket) return null;

	const getSeverityBadgeVariant = (severity: TicketSeverity) => {
		switch (severity) {
			case TicketSeverity.CRITICAL:
				return "destructive";
			case TicketSeverity.HIGH:
				return "default";
			case TicketSeverity.MEDIUM:
				return "secondary";
			case TicketSeverity.LOW:
				return "outline";
			default:
				return "secondary";
		}
	};

	const getStatusBadgeVariant = (status: TicketStatus) => {
		switch (status) {
			case TicketStatus.OPEN:
				return "destructive";
			case TicketStatus.IN_PROGRESS:
				return "default";
			case TicketStatus.RESOLVED:
				return "secondary";
			case TicketStatus.CLOSED:
				return "outline";
			case TicketStatus.IGNORED:
				return "outline";
			default:
				return "secondary";
		}
	};

	const formatCategoryName = (category: TicketCategory) => {
		return category
			.replace(/_/g, " ")
			.toLowerCase()
			.replace(/\b\w/g, (l) => l.toUpperCase());
	};

	const getTypeIcon = (type: TicketType) => {
		return type === TicketType.USER ? (
			<User className="h-4 w-4" />
		) : (
			<Settings className="h-4 w-4" />
		);
	};

	const handleSubmitComment = (e: React.FormEvent) => {
		e.preventDefault();
		if (newComment.trim() && onAddComment) {
			onAddComment(newComment.trim());
			setNewComment("");
		}
	};

	const handleClose = () => {
		setNewComment("");
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{getTypeIcon(ticket.type)}
						Ticket Details
					</DialogTitle>
					<DialogDescription>Ticket ID: {ticket.id}</DialogDescription>
				</DialogHeader>

				<ScrollArea className="h-[70vh] w-full">
					<div className="space-y-6">
						{/* Header Info */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<h3 className="font-semibold text-lg mb-2">{ticket.title}</h3>
								<div className="flex flex-wrap gap-2">
									<Badge
										variant={getSeverityBadgeVariant(ticket.severity)}
										className="capitalize"
									>
										{ticket.severity}
									</Badge>
									<Badge
										variant={getStatusBadgeVariant(ticket.status)}
										className="capitalize"
									>
										{ticket.status.replace(/_/g, " ")}
									</Badge>
									<Badge variant="outline" className="capitalize">
										{ticket.type}
									</Badge>
								</div>
							</div>
							<div className="space-y-2 text-sm">
								<div className="flex items-center gap-2">
									<Calendar className="h-4 w-4" />
									<span>
										Created: {format(new Date(ticket.createdAt), "PPP")}
									</span>
								</div>
								{ticket.occurrenceCount > 1 && (
									<div className="flex items-center gap-2">
										<Hash className="h-4 w-4" />
										<span>Occurrences: {ticket.occurrenceCount}</span>
									</div>
								)}
								{ticket.resolvedAt && (
									<div className="flex items-center gap-2">
										<Calendar className="h-4 w-4" />
										<span>
											Resolved: {format(new Date(ticket.resolvedAt), "PPP")}
										</span>
									</div>
								)}
							</div>
						</div>

						<Separator />

						{/* User Details */}
						{ticket.user && (
							<>
								<Card>
									<CardHeader>
										<CardTitle className="text-base flex items-center gap-2">
											<UserCircle className="h-4 w-4" />
											User Details
										</CardTitle>
									</CardHeader>
									<CardContent className="space-y-3">
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<div>
												<span className="font-medium">Name: </span>
												<span className="text-muted-foreground">
													{ticket.user.firstName} {ticket.user.lastName}
												</span>
											</div>
											<div className="flex items-center gap-2">
												<Mail className="h-4 w-4" />
												<span className="font-medium">Email: </span>
												<span className="text-muted-foreground">
													{ticket.user.email}
												</span>
											</div>
										</div>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
											<div>
												<span className="font-medium">User ID: </span>
												<code className="text-xs bg-muted px-1 rounded">
													{ticket.user.id}
												</code>
											</div>
											<div>
												<span className="font-medium">Role: </span>
												<Badge variant="secondary" className="capitalize">
													{ticket.user.globalRole?.replace(/_/g, " ") || "User"}
												</Badge>
											</div>
										</div>
										<div className="text-sm">
											<span className="font-medium">Member since: </span>
											<span className="text-muted-foreground">
												{format(new Date(ticket.user.createdAt), "PPP")}
											</span>
										</div>
									</CardContent>
								</Card>
								<Separator />
							</>
						)}

						{/* Description */}
						<Card>
							<CardHeader>
								<CardTitle className="text-base">Description</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="whitespace-pre-wrap">{ticket.description}</p>
							</CardContent>
						</Card>

						{/* Category & Technical Details */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Card>
								<CardHeader>
									<CardTitle className="text-base flex items-center gap-2">
										<Tag className="h-4 w-4" />
										Category & Source
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-2">
									<div>
										<span className="font-medium">Category: </span>
										<Badge variant="outline">
											{formatCategoryName(ticket.category)}
										</Badge>
									</div>
									<div>
										<span className="font-medium">Source: </span>
										<Badge variant="secondary" className="capitalize">
											{ticket.source}
										</Badge>
									</div>
									{ticket.module && (
										<div>
											<span className="font-medium">Module: </span>
											<span className="text-muted-foreground">
												{ticket.module}
											</span>
										</div>
									)}
									{ticket.service && (
										<div>
											<span className="font-medium">Service: </span>
											<span className="text-muted-foreground">
												{ticket.service}
											</span>
										</div>
									)}
								</CardContent>
							</Card>

							{ticket.endpoint && (
								<Card>
									<CardHeader>
										<CardTitle className="text-base flex items-center gap-2">
											<Globe className="h-4 w-4" />
											Request Details
										</CardTitle>
									</CardHeader>
									<CardContent className="space-y-2">
										<div>
											<span className="font-medium">Endpoint: </span>
											<code className="text-sm bg-muted px-1 rounded">
												{ticket.endpoint}
											</code>
										</div>
										{ticket.method && (
											<div>
												<span className="font-medium">Method: </span>
												<Badge variant="outline">{ticket.method}</Badge>
											</div>
										)}
										{ticket.httpStatusCode && (
											<div>
												<span className="font-medium">Status Code: </span>
												<Badge
													variant={
														ticket.httpStatusCode >= 400
															? "destructive"
															: "secondary"
													}
												>
													{ticket.httpStatusCode}
												</Badge>
											</div>
										)}
										{ticket.ipAddress && (
											<div>
												<span className="font-medium">IP: </span>
												<span className="text-muted-foreground">
													{ticket.ipAddress}
												</span>
											</div>
										)}
									</CardContent>
								</Card>
							)}
						</div>

						{/* Stack Trace */}
						{ticket.stackTrace && (
							<Card>
								<CardHeader>
									<CardTitle className="text-base flex items-center gap-2">
										<AlertTriangle className="h-4 w-4" />
										Stack Trace
									</CardTitle>
								</CardHeader>
								<CardContent>
									<pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto whitespace-pre-wrap">
										{ticket.stackTrace}
									</pre>
								</CardContent>
							</Card>
						)}

						{/* Context Data */}
						{ticket.context && Object.keys(ticket.context).length > 0 && (
							<Card>
								<CardHeader>
									<CardTitle className="text-base">Context Data</CardTitle>
								</CardHeader>
								<CardContent>
									<pre className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
										{JSON.stringify(ticket.context, null, 2)}
									</pre>
								</CardContent>
							</Card>
						)}

						{/* Resolution Notes */}
						{ticket.resolutionNotes && (
							<Card>
								<CardHeader>
									<CardTitle className="text-base">Resolution Notes</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="whitespace-pre-wrap">
										{ticket.resolutionNotes}
									</p>
									{ticket.resolvedBy && (
										<p className="text-sm text-muted-foreground mt-2">
											Resolved by: {ticket.resolvedBy}
										</p>
									)}
								</CardContent>
							</Card>
						)}

						{/* Comments Section */}
						{ticket.comments && ticket.comments.length > 0 && (
							<Card>
								<CardHeader>
									<CardTitle className="text-base flex items-center gap-2">
										<MessageSquare className="h-4 w-4" />
										Comments ({ticket.comments.length})
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="space-y-4">
										{ticket.comments.map((comment) => (
											<div
												key={comment.id}
												className={`border-l-2 pl-4 ${
													comment.isSystem
														? "border-purple-200 bg-purple-50/50"
														: comment.authorId === ticket.userId
														? "border-blue-200 bg-blue-50/50"
														: "border-green-200 bg-green-50/50"
												}`}
											>
												<div className="flex items-center gap-2 mb-1">
													<span className="font-medium text-sm">
														{comment.authorName || "System"}
													</span>
													{comment.isSystem && (
														<Badge variant="secondary" className="text-xs">
															System
														</Badge>
													)}
													{comment.authorId === ticket.userId && (
														<Badge
															variant="outline"
															className="text-xs border-blue-300 text-blue-700"
														>
															User
														</Badge>
													)}
													{comment.authorId &&
														comment.authorId !== ticket.userId &&
														!comment.isSystem && (
															<Badge
																variant="default"
																className="text-xs bg-green-100 text-green-800 border-green-300"
															>
																Admin
															</Badge>
														)}
													<span className="text-xs text-muted-foreground">
														{format(new Date(comment.createdAt), "PPp")}
													</span>
												</div>
												<p className="text-sm">{comment.content}</p>
											</div>
										))}
									</div>
								</CardContent>
							</Card>
						)}

						{/* Add Comment Section */}
						{onAddComment && (
							<Card>
								<CardHeader>
									<CardTitle className="text-base flex items-center gap-2">
										<MessageSquare className="h-4 w-4" />
										Add Comment
									</CardTitle>
								</CardHeader>
								<CardContent>
									<form onSubmit={handleSubmitComment} className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="content" className="text-sm font-medium">
												Comment <span className="text-destructive">*</span>
											</Label>
											<Textarea
												id="content"
												value={newComment}
												onChange={(e) => setNewComment(e.target.value)}
												placeholder="Enter your comment or update..."
												rows={4}
												required
												disabled={isAddingComment}
											/>
											<p className="text-xs text-muted-foreground">
												This comment will be visible to the user and other
												administrators.
											</p>
										</div>

										<div className="flex justify-end gap-2">
											<Button
												type="button"
												variant="outline"
												onClick={handleClose}
												disabled={isAddingComment}
											>
												Close
											</Button>
											<Button
												type="submit"
												disabled={!newComment.trim() || isAddingComment}
											>
												{isAddingComment ? "Adding..." : "Add Comment"}
											</Button>
										</div>
									</form>
								</CardContent>
							</Card>
						)}
					</div>
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
}
