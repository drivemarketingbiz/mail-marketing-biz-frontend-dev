"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { format } from "date-fns";
import {
	CheckCircle2,
	XCircle,
	Clock,
	Mail,
	Phone,
	Eye,
	MessageSquare,
	MousePointer,
	Search,
	ChevronLeft,
	ChevronRight,
} from "lucide-react";

interface DetailedDeliveriesProps {
	campaignId: string;
	isSmsOnly?: boolean;
}

interface Delivery {
	id: string;
	recipientEmail: string;
	recipient?: {
		id: string;
		firstName?: string;
		lastName?: string;
		phoneNumber?: string;
		email?: string;
	};
	status: string;
	sentAt?: string;
	hasReplied?: boolean;
	repliedAt?: string;
	isOpened?: boolean;
	openCount?: number;
	openedAt?: string;
	isClicked?: boolean;
	clickCount?: number;
	clickedAt?: string;
	smsStatus?: string;
	smsSentAt?: string;
	replyContent?: string;
}

interface DeliveriesResponse {
	items: Delivery[];
	currentPage: number;
	pageSize: number;
	totalItems: number;
	totalPages: number;
}

const DetailedDeliveries = ({
	campaignId,
	isSmsOnly,
}: DetailedDeliveriesProps) => {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [statusFilter, setStatusFilter] = useState("all");
	const [engagementFilter, setEngagementFilter] = useState("all");
	const [searchTerm, setSearchTerm] = useState("");
	const [showResponses, setShowResponses] = useState(false);

	const { data, isLoading, refetch } = useApiQuery<
		Response<DeliveriesResponse>
	>(
		[
			"campaign-detailed-deliveries",
			campaignId,
			String(page),
			String(pageSize),
			statusFilter,
			engagementFilter,
			searchTerm,
		],
		`/email-campaigns/${campaignId}/deliveries?page=${page}&pageSize=${pageSize}&status=${statusFilter}&engagement=${engagementFilter}&search=${encodeURIComponent(
			searchTerm
		)}`
	);

	const handleSearch = () => {
		refetch();
	};

	const getStatusBadge = (status: string, smsStatus?: string) => {
		if (isSmsOnly && smsStatus) {
			switch (smsStatus) {
				case "sent":
					return (
						<Badge className="flex items-center gap-1 bg-green-100 text-green-800">
							<CheckCircle2 size={12} /> Sent
						</Badge>
					);
				case "failed":
					return (
						<Badge variant="destructive" className="flex items-center gap-1">
							<XCircle size={12} /> Failed
						</Badge>
					);
				case "pending":
					return (
						<Badge variant="outline" className="flex items-center gap-1">
							<Clock size={12} /> Pending
						</Badge>
					);
				default:
					return <Badge variant="outline">{smsStatus}</Badge>;
			}
		}

		switch (status) {
			case "sent":
				return (
					<Badge className="flex items-center gap-1 bg-green-100 text-green-800">
						<CheckCircle2 size={12} /> Sent
					</Badge>
				);
			case "failed":
				return (
					<Badge variant="destructive" className="flex items-center gap-1">
						<XCircle size={12} /> Failed
					</Badge>
				);
			case "pending":
				return (
					<Badge variant="outline" className="flex items-center gap-1">
						<Clock size={12} /> Pending
					</Badge>
				);
			default:
				return <Badge variant="outline">{status}</Badge>;
		}
	};

	const getEngagementBadges = (delivery: Delivery) => {
		const badges = [];

		if (delivery.isOpened) {
			badges.push(
				<Badge
					key="opened"
					variant="secondary"
					className="flex items-center gap-1"
				>
					<Eye size={12} /> Opened ({delivery.openCount || 0})
				</Badge>
			);
		}

		if (delivery.isClicked) {
			badges.push(
				<Badge
					key="clicked"
					variant="secondary"
					className="flex items-center gap-1"
				>
					<MousePointer size={12} /> Clicked ({delivery.clickCount || 0})
				</Badge>
			);
		}

		if (delivery.hasReplied) {
			badges.push(
				<Badge
					key="replied"
					variant="secondary"
					className="flex items-center gap-1"
				>
					<MessageSquare size={12} /> Replied
				</Badge>
			);
		}

		return badges.length > 0 ? (
			<div className="flex flex-wrap gap-1">{badges}</div>
		) : null;
	};

	const totalPages = data?.data
		? Math.ceil(data.data.totalItems / pageSize)
		: 0;

	return (
		<Card className="p-6 w-full">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Detailed Deliveries</h3>
					<p className="text-sm text-muted-foreground">
						View and filter all campaign deliveries
					</p>
				</div>
				{/* {data?.data?.dailySendingLimit && (
					<div className="text-sm">
						<span className="font-medium">Daily Sending Limit:</span>{" "}
						<Badge
							variant={
								(data.data.todaySentCount ?? 0) >=
								(data.data.dailySendingLimit ?? 0)
									? "destructive"
									: "outline"
							}
						>
							{data.data.todaySentCount ?? 0} / {data.data.dailySendingLimit}
						</Badge>
					</div>
				)} */}
			</div>

			<div className="space-y-4 mb-6">
				<div className="flex flex-col sm:flex-row gap-4">
					<div className="flex-1">
						<div className="relative">
							<Input
								placeholder="Search by email or name..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								onKeyDown={(e) => e.key === "Enter" && handleSearch()}
								className="pr-10"
							/>
							<Button
								variant="ghost"
								size="icon"
								className="absolute right-0 top-0 h-full"
								onClick={handleSearch}
							>
								<Search size={16} />
							</Button>
						</div>
					</div>
					<div className="flex gap-2">
						<Select value={statusFilter} onValueChange={setStatusFilter}>
							<SelectTrigger className="w-[140px]">
								<SelectValue placeholder="Status" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All Statuses</SelectItem>
								<SelectItem value="sent">Sent</SelectItem>
								<SelectItem value="failed">Failed</SelectItem>
								<SelectItem value="pending">Pending</SelectItem>
							</SelectContent>
						</Select>
						<Select
							value={engagementFilter}
							onValueChange={setEngagementFilter}
						>
							<SelectTrigger className="w-[140px]">
								<SelectValue placeholder="Engagement" />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">All</SelectItem>
								<SelectItem value="opened">Opened</SelectItem>
								<SelectItem value="clicked">Clicked</SelectItem>
								<SelectItem value="replied">Replied</SelectItem>
								<SelectItem value="none">No Engagement</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>
				<div className="flex items-center">
					<Checkbox
						id="show-responses"
						checked={showResponses}
						onCheckedChange={(checked) => setShowResponses(!!checked)}
					/>
					<label htmlFor="show-responses" className="ml-2 text-sm">
						Show response content when available
					</label>
				</div>
			</div>

			{isLoading ? (
				<div className="h-[400px] flex items-center justify-center">
					<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
				</div>
			) : (
				<>
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Recipient</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Sent At</TableHead>
									<TableHead>Engagement</TableHead>
									{showResponses && <TableHead>Response</TableHead>}
								</TableRow>
							</TableHeader>
							<TableBody>
								{data?.data?.items.length === 0 ? (
									<TableRow>
										<TableCell
											colSpan={showResponses ? 5 : 4}
											className="text-center py-8 text-muted-foreground"
										>
											No deliveries found matching your filters
										</TableCell>
									</TableRow>
								) : (
									data?.data?.items.map((delivery) => (
										<TableRow key={delivery.id}>
											<TableCell>
												<div className="flex flex-col">
													<div className="font-medium flex items-center gap-1">
														{isSmsOnly ? (
															<>
																<Phone
																	size={14}
																	className="text-muted-foreground"
																/>
																{delivery.recipient?.phoneNumber || "Unknown"}
															</>
														) : (
															<>
																<Mail
																	size={14}
																	className="text-muted-foreground"
																/>
																{delivery.recipientEmail}
															</>
														)}
													</div>
													{delivery.recipient && (
														<div className="text-sm text-muted-foreground">
															{[
																delivery.recipient.firstName,
																delivery.recipient.lastName,
															]
																.filter(Boolean)
																.join(" ") || "No name"}
														</div>
													)}
												</div>
											</TableCell>
											<TableCell>
												{getStatusBadge(delivery.status, delivery.smsStatus)}
											</TableCell>
											<TableCell>
												{delivery.sentAt ? (
													format(
														new Date(delivery.sentAt),
														"MMM d, yyyy 'at' h:mm a"
													)
												) : (
													<span className="text-muted-foreground">
														Not sent
													</span>
												)}
											</TableCell>
											<TableCell>
												{getEngagementBadges(delivery) || (
													<span className="text-muted-foreground text-sm">
														No engagement
													</span>
												)}
											</TableCell>
											{showResponses && (
												<TableCell>
													{delivery.hasReplied && delivery.replyContent ? (
														<div className="max-w-xs overflow-hidden text-ellipsis">
															<p className="text-sm">{delivery.replyContent}</p>
															<p className="text-xs text-muted-foreground">
																{delivery.repliedAt &&
																	format(
																		new Date(delivery.repliedAt),
																		"MMM d, yyyy 'at' h:mm a"
																	)}
															</p>
														</div>
													) : (
														<span className="text-muted-foreground text-sm">
															No response
														</span>
													)}
												</TableCell>
											)}
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</div>

					<div className="flex items-center justify-between mt-4">
						<div className="text-sm text-muted-foreground">
							Showing {data?.data?.items.length || 0} of{" "}
							{data?.data?.totalItems || 0} deliveries
						</div>
						<div className="flex items-center gap-2">
							<Select
								value={String(pageSize)}
								onValueChange={(value) => setPageSize(Number(value))}
							>
								<SelectTrigger className="w-[80px]">
									<SelectValue placeholder="10" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="10">10</SelectItem>
									<SelectItem value="25">25</SelectItem>
									<SelectItem value="50">50</SelectItem>
									<SelectItem value="100">100</SelectItem>
								</SelectContent>
							</Select>
							<div className="flex items-center gap-1">
								<Button
									variant="outline"
									size="icon"
									onClick={() => setPage((prev) => Math.max(1, prev - 1))}
									disabled={page === 1}
								>
									<ChevronLeft size={16} />
								</Button>
								<span className="text-sm mx-2">
									Page {page} of {totalPages || 1}
								</span>
								<Button
									variant="outline"
									size="icon"
									onClick={() =>
										setPage((prev) => (prev < totalPages ? prev + 1 : prev))
									}
									disabled={page >= totalPages}
								>
									<ChevronRight size={16} />
								</Button>
							</div>
						</div>
					</div>
				</>
			)}
		</Card>
	);
};

export default DetailedDeliveries;
