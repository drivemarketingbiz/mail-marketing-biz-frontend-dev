"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { DataTable } from "@/components/dataTable";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import {
	AdminSubscription,
	AdminSubscriptionsResponse,
	AdminUser,
} from "@/interfaces/admin";
import {
	SubscriptionStatus,
	BillingInterval,
	formatPrice,
	getBillingIntervalLabel,
} from "@/interfaces/billing";
import {
	MoreHorizontal,
	Eye,
	ArrowUpDown,
	CreditCard,
	Calendar,
} from "lucide-react";
import { format } from "date-fns";
import SubscriptionKpiCards from "./_components/subscriptionKpiCards";

export default function AdminSubscriptionsPage() {
	const router = useRouter();
	const [page, setPage] = useState(1);
	const [limit, setLimit] = useState(20);
	const [statusFilter, setStatusFilter] = useState("all");
	const [billingIntervalFilter, setBillingIntervalFilter] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");

	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedSearch(searchQuery);
		}, 300);

		return () => clearTimeout(timer);
	}, [searchQuery]);

	useEffect(() => {
		setPage(1);
	}, [debouncedSearch, statusFilter, billingIntervalFilter]);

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

		if (billingIntervalFilter !== "all") {
			params.set("billingInterval", billingIntervalFilter);
		}

		return params.toString();
	}, [page, limit, debouncedSearch, statusFilter, billingIntervalFilter]);

	const {
		data: subscriptionsData,
		isFetching,
		refetch,
	} = useApiQuery<Response<AdminSubscriptionsResponse>>(
		["admin-subscriptions", queryParams],
		`/admin/subscriptions?${queryParams}`
	);

	const getStatusBadgeVariant = (status: SubscriptionStatus) => {
		switch (status) {
			case SubscriptionStatus.ACTIVE:
				return "default";
			case SubscriptionStatus.CANCELLED:
				return "secondary";
			case SubscriptionStatus.PAST_DUE:
				return "destructive";
			case SubscriptionStatus.PAUSED:
				return "outline";
			case SubscriptionStatus.EXPIRED:
				return "secondary";
			default:
				return "outline";
		}
	};

	const getBillingIntervalBadgeVariant = (interval: BillingInterval) => {
		switch (interval) {
			case BillingInterval.YEARLY:
				return "default";
			case BillingInterval.MONTHLY:
				return "secondary";
			case BillingInterval.FREE:
				return "outline";
			default:
				return "outline";
		}
	};

	const formatUserName = (user: AdminUser) => {
		return `${user.firstName} ${user.lastName || ""}`.trim();
	};

	const getInitials = (user: AdminUser) => {
		const firstName = user.firstName?.[0] || "";
		const lastName = user.lastName?.[0] || "";
		return `${firstName}${lastName}`.toUpperCase();
	};

	const handleViewSubscription = (subscription: AdminSubscription) => {
		router.push(`/admin/users/${subscription.user.id}`);
	};

	const columns: ColumnDef<AdminSubscription>[] = [
		{
			accessorKey: "user",
			header: "User",
			cell: ({ row }) => {
				const subscription = row.original;
				const user = subscription.user;
				return (
					<div className="flex items-center space-x-3">
						<Avatar className="h-8 w-8">
							<AvatarFallback>{getInitials(user)}</AvatarFallback>
						</Avatar>
						<div>
							<div className="font-medium">{formatUserName(user)}</div>
							<div className="text-sm text-muted-foreground">{user.email}</div>
							{user.isSuspended && (
								<Badge variant="destructive" className="text-xs mt-1">
									Suspended
								</Badge>
							)}
						</div>
					</div>
				);
			},
		},
		{
			accessorKey: "planId",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Plan
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const subscription = row.original;
				return (
					<div className="flex items-center space-x-2">
						<CreditCard className="h-4 w-4 text-muted-foreground" />
						<span className="font-medium">{subscription.planName}</span>
					</div>
				);
			},
		},
		{
			accessorKey: "status",
			header: "Status",
			cell: ({ row }) => {
				const status = row.original.status;
				return (
					<Badge variant={getStatusBadgeVariant(status)} className="capitalize">
						{status.replace("_", " ")}
					</Badge>
				);
			},
		},
		{
			accessorKey: "billingInterval",
			header: "Billing",
			cell: ({ row }) => {
				const interval = row.original.billingInterval;
				return (
					<Badge
						variant={getBillingIntervalBadgeVariant(interval)}
						className="capitalize"
					>
						{interval}
					</Badge>
				);
			},
		},
		{
			accessorKey: "amount",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Amount
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const subscription = row.original;
				return (
					<div>
						<span className="font-medium">
							{formatPrice(subscription.amount, subscription.currency)}
						</span>
						<span className="text-muted-foreground text-sm">
							{getBillingIntervalLabel(subscription.billingInterval)}
						</span>
					</div>
				);
			},
		},
		{
			accessorKey: "nextBillDate",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Next Bill Date
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const nextBillDate = row.original.nextBillDate;
				return (
					<div className="flex items-center space-x-2">
						<Calendar className="h-4 w-4 text-muted-foreground" />
						<span className="text-sm">
							{format(new Date(nextBillDate), "MMM dd, yyyy")}
						</span>
					</div>
				);
			},
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
					className="px-0 hover:bg-transparent"
				>
					Created
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const createdAt = row.original.createdAt;
				return (
					<span className="text-sm">
						{format(new Date(createdAt), "MMM dd, yyyy")}
					</span>
				);
			},
		},
		{
			id: "actions",
			header: "Actions",
			cell: ({ row }) => {
				const subscription = row.original;

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem
								onClick={() => handleViewSubscription(subscription)}
							>
								<Eye className="mr-2 h-4 w-4" />
								View User Details
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={statusFilter} onValueChange={setStatusFilter}>
				<SelectTrigger className="w-[140px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Status</SelectItem>
					<SelectItem value={SubscriptionStatus.ACTIVE}>Active</SelectItem>
					<SelectItem value={SubscriptionStatus.CANCELLED}>
						Cancelled
					</SelectItem>
					<SelectItem value={SubscriptionStatus.PAST_DUE}>Past Due</SelectItem>
					<SelectItem value={SubscriptionStatus.PAUSED}>Paused</SelectItem>
					<SelectItem value={SubscriptionStatus.EXPIRED}>Expired</SelectItem>
				</SelectContent>
			</Select>
			<Select
				value={billingIntervalFilter}
				onValueChange={setBillingIntervalFilter}
			>
				<SelectTrigger className="w-[140px]">
					<SelectValue placeholder="Billing" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Billing</SelectItem>
					<SelectItem value={BillingInterval.MONTHLY}>Monthly</SelectItem>
					<SelectItem value={BillingInterval.YEARLY}>Yearly</SelectItem>
					<SelectItem value={BillingInterval.FREE}>Free</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	const subscriptions = subscriptionsData?.data?.subscriptions || [];
	const totalPages = Math.ceil((subscriptionsData?.data?.total || 0) / limit);

	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold">
					All Subscriptions ({subscriptionsData?.data?.total || 0})
				</h1>
				<p className="text-muted-foreground">
					Manage user subscriptions, billing, and plan details
				</p>
			</div>

			<SubscriptionKpiCards />

			<DataTable
				columns={columns}
				data={subscriptions}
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
					placeholder: "Search by user name, email, or plan...",
				}}
			/>
		</div>
	);
}
