"use client";

import React, { useState, useEffect, useMemo } from "react";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useQueryClient } from "@tanstack/react-query";
import { Response } from "@/interfaces/response";
import {
	Ticket,
	TicketStatus,
	TicketSeverity,
	TicketCategory,
	TicketType,
} from "@/interfaces/ticket";
import {
	MoreHorizontal,
	Eye,
	CheckCircle,
	MessageSquare,
	ArrowUpDown,
	User,
	Settings,
	Edit,
} from "lucide-react";
import { format } from "date-fns";
import TicketKpiCards from "./_components/ticketKpiCards";
import TicketDetailsModal from "./_components/ticketDetailsModal";
import TicketResolveModal from "./_components/ticketResolveModal";
import TicketCommentModal from "./_components/ticketCommentModal";
import TicketStatusModal from "./_components/ticketStatusModal";

interface PaginatedTicketsResponse {
	tickets: Ticket[];
	total: number;
}

export default function AdminTicketsPage() {
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(20);
	const [statusFilter, setStatusFilter] = useState("open");
	const [severityFilter, setSeverityFilter] = useState("all");
	const [categoryFilter, setCategoryFilter] = useState("all");
	const [typeFilter, setTypeFilter] = useState("user");
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");

	const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
	const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
	const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
	const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
	const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const queryClient = useQueryClient();

	// Debounce search query
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(timer);
	}, [searchQuery]);

	// Reset to page 1 when filters change
	useEffect(() => {
		setPage(1);
	}, [
		debouncedSearch,
		statusFilter,
		severityFilter,
		categoryFilter,
		typeFilter,
	]);

	// Build query parameters
	const queryParams = useMemo(() => {
		const params = new URLSearchParams({
			page: page.toString(),
			limit: limit.toString(),
		});

		if (debouncedSearch.trim()) {
			params.set("search", debouncedSearch.trim());
		}
		if (statusFilter !== "all") {
			params.set("status", statusFilter);
		}
		if (severityFilter !== "all") {
			params.set("severity", severityFilter);
		}
		if (categoryFilter !== "all") {
			params.set("category", categoryFilter);
		}
		if (typeFilter !== "all") {
			params.set("type", typeFilter);
		}

		return params.toString();
	}, [
		page,
		limit,
		debouncedSearch,
		statusFilter,
		severityFilter,
		categoryFilter,
		typeFilter,
	]);

	const {
		data: ticketsData,
		isFetching,
		refetch,
	} = useApiQuery<Response<PaginatedTicketsResponse>>(
		["admin-tickets", queryParams],
		`/admin/tickets?${queryParams}`
	);

	const resolveTicketMutation = useApiMutation(
		(params: { ticketId: string }) =>
			`/admin/tickets/${params.ticketId}/resolve`,
		"PATCH",
		{
			onSuccess: () => {
				toast({ title: "Ticket resolved successfully" });
				refetch();
				setIsResolveModalOpen(false);
				setSelectedTicket(null);
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const addCommentMutation = useApiMutation(
		(params: { ticketId: string }) =>
			`/admin/tickets/${params.ticketId}/comments`,
		"POST",
		{
			onSuccess: () => {
				toast({ title: "Comment added successfully" });
				refetch();
				if (isCommentModalOpen) {
					setIsCommentModalOpen(false);
					setSelectedTicket(null);
				}
				queryClient.invalidateQueries({
					queryKey: ["admin-ticket-details", selectedTicket?.id || "none"],
				});
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const updateStatusMutation = useApiMutation(
		(params: { ticketId: string }) =>
			`/admin/tickets/${params.ticketId}/status`,
		"PATCH",
		{
			onSuccess: () => {
				toast({ title: "Ticket status updated successfully" });
				refetch();
				setIsStatusModalOpen(false);
				setSelectedTicket(null);
			},
			onError: (error) => showErrorToast(error),
		}
	);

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

	const getTypeIcon = (type: TicketType) => {
		return type === TicketType.USER ? (
			<User className="h-4 w-4" />
		) : (
			<Settings className="h-4 w-4" />
		);
	};

	const formatCategoryName = (category: TicketCategory) => {
		return category
			.replace(/_/g, " ")
			.toLowerCase()
			.replace(/\b\w/g, (l) => l.toUpperCase());
	};

	const handleViewTicket = (ticket: Ticket) => {
		setSelectedTicket(ticket);
		setIsDetailsModalOpen(true);
	};

	const handleResolveTicket = (ticket: Ticket) => {
		setSelectedTicket(ticket);
		setIsResolveModalOpen(true);
	};

	const handleAddComment = (ticket: Ticket) => {
		setSelectedTicket(ticket);
		setIsCommentModalOpen(true);
	};

	const handleUpdateStatus = (ticket: Ticket) => {
		setSelectedTicket(ticket);
		setIsStatusModalOpen(true);
	};

	const handleStatusUpdate = (
		status: TicketStatus,
		updatedBy: string,
		notes?: string
	) => {
		if (selectedTicket) {
			updateStatusMutation.mutate({
				params: { ticketId: selectedTicket.id },
				body: { status, updatedBy, notes },
			});
		}
	};

	const tickets = ticketsData?.data?.tickets || [];
	const totalTickets = ticketsData?.data?.total || 0;
	const totalPages = Math.ceil(totalTickets / limit);

	const columns: ColumnDef<Ticket>[] = [
		{
			accessorKey: "id",
			header: "ID",
			cell: ({ row }) => (
				<div className="font-mono text-xs">
					{row.original.id.substring(0, 8)}...
				</div>
			),
		},
		{
			accessorKey: "title",
			header: ({ column }) => {
				return (
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="h-auto p-0 font-medium"
					>
						Title
						<ArrowUpDown className="ml-2 h-4 w-4" />
					</Button>
				);
			},
			cell: ({ row }) => (
				<div className="max-w-[300px] truncate" title={row.original.title}>
					{row.original.title}
				</div>
			),
		},
		{
			accessorKey: "type",
			header: "Type",
			cell: ({ row }) => (
				<div className="flex items-center space-x-2">
					{getTypeIcon(row.original.type)}
					<Badge variant="outline" className="capitalize">
						{row.original.type}
					</Badge>
				</div>
			),
		},
		{
			accessorKey: "severity",
			header: "Severity",
			cell: ({ row }) => (
				<Badge
					variant={getSeverityBadgeVariant(row.original.severity)}
					className="capitalize"
				>
					{row.original.severity}
				</Badge>
			),
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge
					variant={getStatusBadgeVariant(row.original.status)}
					className="capitalize"
				>
					{row.original.status.replace(/_/g, " ")}
				</Badge>
			),
		},
		{
			accessorKey: "category",
			header: "Category",
			cell: ({ row }) => (
				<Badge variant="outline" className="text-xs">
					{formatCategoryName(row.original.category)}
				</Badge>
			),
		},
		{
			accessorKey: "occurrenceCount",
			header: "Count",
			cell: ({ row }) => (
				<div className="text-center">
					{row.original.occurrenceCount > 1 && (
						<Badge variant="secondary" className="text-xs">
							{row.original.occurrenceCount}x
						</Badge>
					)}
				</div>
			),
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => {
				return (
					<Button
						variant="ghost"
						onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
						className="h-auto p-0 font-medium"
					>
						Created
						<ArrowUpDown className="ml-2 h-4 w-4" />
					</Button>
				);
			},
			cell: ({ row }) => (
				<div className="text-sm text-muted-foreground">
					{format(new Date(row.original.createdAt), "MMM dd, yyyy")}
				</div>
			),
		},
		{
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const ticket = row.original;

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<span className="sr-only">Open menu</span>
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuItem onClick={() => handleViewTicket(ticket)}>
								<Eye className="mr-2 h-4 w-4" />
								View Details
							</DropdownMenuItem>
							{ticket.status !== TicketStatus.RESOLVED && (
								<DropdownMenuItem onClick={() => handleResolveTicket(ticket)}>
									<CheckCircle className="mr-2 h-4 w-4" />
									Resolve
								</DropdownMenuItem>
							)}
							<DropdownMenuItem onClick={() => handleAddComment(ticket)}>
								<MessageSquare className="mr-2 h-4 w-4" />
								Add Comment
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => handleUpdateStatus(ticket)}>
								<Edit className="mr-2 h-4 w-4" />
								Edit Status
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const filterComponent = (
		<div className="flex flex-wrap gap-2">
			<Select value={typeFilter} onValueChange={setTypeFilter}>
				<SelectTrigger className="w-[120px]">
					<SelectValue placeholder="Type" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Types</SelectItem>
					<SelectItem value="user">User</SelectItem>
					<SelectItem value="system">System</SelectItem>
				</SelectContent>
			</Select>
			<Select value={statusFilter} onValueChange={setStatusFilter}>
				<SelectTrigger className="w-[140px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Status</SelectItem>
					<SelectItem value="open">Open</SelectItem>
					<SelectItem value="in_progress">In Progress</SelectItem>
					<SelectItem value="resolved">Resolved</SelectItem>
					<SelectItem value="closed">Closed</SelectItem>
					<SelectItem value="ignored">Ignored</SelectItem>
				</SelectContent>
			</Select>
			<Select value={severityFilter} onValueChange={setSeverityFilter}>
				<SelectTrigger className="w-[120px]">
					<SelectValue placeholder="Severity" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Severity</SelectItem>
					<SelectItem value="critical">Critical</SelectItem>
					<SelectItem value="high">High</SelectItem>
					<SelectItem value="medium">Medium</SelectItem>
					<SelectItem value="low">Low</SelectItem>
				</SelectContent>
			</Select>
			<Select value={categoryFilter} onValueChange={setCategoryFilter}>
				<SelectTrigger className="w-[160px]">
					<SelectValue placeholder="Category" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Categories</SelectItem>
					<SelectItem value="bug_report">Bug Report</SelectItem>
					<SelectItem value="feature_request">Feature Request</SelectItem>
					<SelectItem value="support_request">Support Request</SelectItem>
					<SelectItem value="technical_issue">Technical Issue</SelectItem>
					<SelectItem value="billing_inquiry">Billing Inquiry</SelectItem>
					<SelectItem value="account_issue">Account Issue</SelectItem>
					<SelectItem value="validation_error">Validation Error</SelectItem>
					<SelectItem value="authentication_error">Auth Error</SelectItem>
					<SelectItem value="database_error">Database Error</SelectItem>
					<SelectItem value="email_error">Email Error</SelectItem>
					<SelectItem value="other">Other</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	// Fetch individual ticket details when modal opens
	const { data: ticketDetailsData, isFetching: isFetchingDetails } =
		useApiQuery<Response<Ticket>>(
			selectedTicket
				? ["admin-ticket-details", selectedTicket.id]
				: ["admin-ticket-details", "none"],
			selectedTicket
				? `/admin/tickets/${selectedTicket.id}`
				: "/admin/tickets/none",
			{
				enabled: !!selectedTicket && isDetailsModalOpen,
			}
		);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold">All Tickets ({totalTickets})</h1>
				<p className="text-muted-foreground">
					Manage user and system tickets, track resolutions, and monitor support
					metrics
				</p>
			</div>

			<TicketKpiCards />

			<DataTable
				columns={columns}
				data={tickets}
				filterComponent={filterComponent}
				refresh={refetch}
				loading={isFetching}
				pagination={{
					currentPage: page,
					totalPages,
					onPageChange: setPage,
					pageSize: limit,
					onPageSizeChange: setLimit,
				}}
				searchProps={{
					value: searchQuery,
					onChange: setSearchQuery,
					placeholder: "Search tickets by title, description, or ID...",
				}}
			/>

			{/* Ticket Details Modal */}
			<TicketDetailsModal
				ticket={ticketDetailsData?.data || selectedTicket}
				isOpen={isDetailsModalOpen}
				onClose={() => {
					setIsDetailsModalOpen(false);
					setSelectedTicket(null);
				}}
				onAddComment={(content: string) => {
					const currentTicket = ticketDetailsData?.data || selectedTicket;
					if (currentTicket) {
						addCommentMutation.mutate({
							params: { ticketId: currentTicket.id },
							body: { content, isSystem: false },
						});
					}
				}}
				isAddingComment={addCommentMutation.isPending}
			/>

			{/* Resolve Ticket Modal */}
			<TicketResolveModal
				ticket={selectedTicket}
				isOpen={isResolveModalOpen}
				onClose={() => {
					setIsResolveModalOpen(false);
					setSelectedTicket(null);
				}}
				onResolve={(resolvedBy: string, notes?: string) => {
					if (selectedTicket) {
						resolveTicketMutation.mutate({
							params: { ticketId: selectedTicket.id },
							body: { resolvedBy, notes },
						});
					}
				}}
				isLoading={resolveTicketMutation.isPending}
			/>

			{/* Add Comment Modal */}
			<TicketCommentModal
				ticket={selectedTicket}
				isOpen={isCommentModalOpen}
				onClose={() => {
					setIsCommentModalOpen(false);
					setSelectedTicket(null);
				}}
				onAddComment={(content: string) => {
					if (selectedTicket) {
						addCommentMutation.mutate({
							params: { ticketId: selectedTicket.id },
							body: { content, isSystem: false },
						});
					}
				}}
				isLoading={addCommentMutation.isPending}
			/>

			{/* Ticket Status Modal */}
			<TicketStatusModal
				ticket={selectedTicket}
				isOpen={isStatusModalOpen}
				onClose={() => {
					setIsStatusModalOpen(false);
					setSelectedTicket(null);
				}}
				onUpdateStatus={handleStatusUpdate}
				isLoading={updateStatusMutation.isPending}
			/>
		</div>
	);
}
