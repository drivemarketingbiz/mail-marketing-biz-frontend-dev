"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format, subHours } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Filter, Clock, X, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuCheckboxItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Status = "new" | "active" | "pending";
type Source = "LinkedIn" | "Website" | "Twitter";

interface Filters {
	status: Status[];
	source: Source[];
	unreadOnly: boolean;
}

const dummyConversations = [
	{
		id: "1",
		leadName: "John Smith",
		email: "john.smith@example.com",
		formName: "Contact Sales Form",
		lastMessage:
			"I'm interested in your enterprise plan and would like to discuss pricing options.",
		lastMessageDate: subHours(new Date(), 1).toISOString(),
		status: "new",
		avatar: "/avatars/01.png",
		unreadCount: 3,
		source: "LinkedIn",
	},
	{
		id: "2",
		leadName: "Sarah Johnson",
		email: "sarah.j@example.com",
		formName: "Demo Request Form",
		lastMessage:
			"When can we schedule a demo? I'd like to see the platform in action.",
		lastMessageDate: subHours(new Date(), 3).toISOString(),
		status: "active",
		avatar: "/avatars/02.png",
		unreadCount: 1,
		source: "Website",
	},
	{
		id: "3",
		leadName: "Mike Wilson",
		email: "mike.wilson@example.com",
		formName: "Pricing Inquiry",
		lastMessage: "Do you offer monthly plans? Looking for flexible options.",
		lastMessageDate: subHours(new Date(), 5).toISOString(),
		status: "pending",
		avatar: "/avatars/03.png",
		unreadCount: 0,
		source: "Twitter",
	},
] as const;

const allStatuses: Status[] = ["new", "active", "pending"];
const allSources: Source[] = ["LinkedIn", "Website", "Twitter"];

export function ActiveConversationsList() {
	const [searchQuery, setSearchQuery] = useState("");
	const [filters, setFilters] = useState<Filters>({
		status: [],
		source: [],
		unreadOnly: false,
	});

	const getBadgeVariant = (status: string) => {
		switch (status) {
			case "new":
				return "default";
			case "active":
				return "secondary";
			default:
				return "outline";
		}
	};

	const filteredConversations = dummyConversations.filter((conversation) => {
		// Search filter
		const matchesSearch =
			searchQuery === "" ||
			conversation.leadName.toLowerCase().includes(searchQuery.toLowerCase()) ||
			conversation.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
			conversation.lastMessage
				.toLowerCase()
				.includes(searchQuery.toLowerCase());

		// Status filter
		const matchesStatus =
			filters.status.length === 0 ||
			filters.status.includes(conversation.status as Status);

		// Source filter
		const matchesSource =
			filters.source.length === 0 ||
			filters.source.includes(conversation.source as Source);

		// Unread filter
		const matchesUnread = !filters.unreadOnly || conversation.unreadCount > 0;

		return matchesSearch && matchesStatus && matchesSource && matchesUnread;
	});

	const clearFilters = () => {
		setFilters({
			status: [],
			source: [],
			unreadOnly: false,
		});
	};

	const hasActiveFilters =
		filters.status.length > 0 ||
		filters.source.length > 0 ||
		filters.unreadOnly;

	return (
		<div className="space-y-6">
			{/* Search and Filters Header */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
					<Input
						placeholder="Search by name, email or message..."
						className="pl-9 h-11"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<div className="flex gap-2">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant={hasActiveFilters ? "default" : "outline"}
								className="h-11 px-4 gap-2"
							>
								<Filter className="h-4 w-4" />
								Filters
								{hasActiveFilters && (
									<Badge variant="secondary" className="ml-1">
										{filters.status.length +
											filters.source.length +
											(filters.unreadOnly ? 1 : 0)}
									</Badge>
								)}
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-[200px]">
							<DropdownMenuLabel>Filter Conversations</DropdownMenuLabel>
							<DropdownMenuSeparator />

							<div className="p-2">
								<div className="space-y-2">
									<h4 className="text-sm font-medium">Status</h4>
									{allStatuses.map((status) => (
										<DropdownMenuCheckboxItem
											key={status}
											checked={filters.status.includes(status)}
											onCheckedChange={(checked) => {
												setFilters((prev) => ({
													...prev,
													status: checked
														? [...prev.status, status]
														: prev.status.filter((s) => s !== status),
												}));
											}}
										>
											<Badge
												variant={getBadgeVariant(status)}
												className="capitalize"
											>
												{status}
											</Badge>
										</DropdownMenuCheckboxItem>
									))}
								</div>

								<DropdownMenuSeparator className="my-2" />

								<div className="space-y-2">
									<h4 className="text-sm font-medium">Source</h4>
									{allSources.map((source) => (
										<DropdownMenuCheckboxItem
											key={source}
											checked={filters.source.includes(source)}
											onCheckedChange={(checked) => {
												setFilters((prev) => ({
													...prev,
													source: checked
														? [...prev.source, source]
														: prev.source.filter((s) => s !== source),
												}));
											}}
										>
											{source}
										</DropdownMenuCheckboxItem>
									))}
								</div>

								<DropdownMenuSeparator className="my-2" />

								<DropdownMenuCheckboxItem
									checked={filters.unreadOnly}
									onCheckedChange={(checked) => {
										setFilters((prev) => ({
											...prev,
											unreadOnly: checked,
										}));
									}}
								>
									Unread Only
								</DropdownMenuCheckboxItem>
							</div>

							{hasActiveFilters && (
								<>
									<DropdownMenuSeparator />
									<div className="p-2">
										<Button
											variant="outline"
											size="sm"
											className="w-full text-xs"
											onClick={clearFilters}
										>
											<X className="h-3 w-3 mr-2" />
											Clear Filters
										</Button>
									</div>
								</>
							)}
						</DropdownMenuContent>
					</DropdownMenu>
					<Button className="h-11 px-4 gap-2" variant="default">
						<MessageSquare className="h-4 w-4" />
						New Message
					</Button>
				</div>
			</div>

			{/* Active Filters */}
			{hasActiveFilters && (
				<div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg">
					<span className="text-sm font-medium">Active Filters:</span>
					<div className="flex flex-wrap gap-2">
						{filters.status.map((status) => (
							<Badge
								key={status}
								variant="secondary"
								className="capitalize gap-1 px-2 py-1 hover:bg-secondary/80"
								onClick={() => {
									setFilters((prev) => ({
										...prev,
										status: prev.status.filter((s) => s !== status),
									}));
								}}
							>
								{status}
								<X className="h-3 w-3" />
							</Badge>
						))}
						{filters.source.map((source) => (
							<Badge
								key={source}
								variant="secondary"
								className="gap-1 px-2 py-1 hover:bg-secondary/80"
								onClick={() => {
									setFilters((prev) => ({
										...prev,
										source: prev.source.filter((s) => s !== source),
									}));
								}}
							>
								{source}
								<X className="h-3 w-3" />
							</Badge>
						))}
						{filters.unreadOnly && (
							<Badge
								variant="secondary"
								className="gap-1 px-2 py-1 hover:bg-secondary/80"
								onClick={() => {
									setFilters((prev) => ({
										...prev,
										unreadOnly: false,
									}));
								}}
							>
								Unread Only
								<X className="h-3 w-3" />
							</Badge>
						)}
					</div>
					<Button
						variant="ghost"
						size="sm"
						className="ml-auto text-xs"
						onClick={clearFilters}
					>
						Clear All
					</Button>
				</div>
			)}

			{/* Conversations Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
				{filteredConversations.map((conversation) => (
					<Card
						key={conversation.id}
						className="group relative overflow-hidden hover:shadow-lg transition-all duration-200"
					>
						<div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/40 via-primary/60 to-primary/40" />
						<CardContent className="p-5">
							<div className="flex items-start gap-4">
								<Avatar className="h-12 w-12 border-2 border-background ring-2 ring-muted">
									<AvatarImage src={conversation.avatar} />
									<AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/30 text-primary">
										{conversation.leadName
											.split(" ")
											.map((n) => n[0])
											.join("")}
									</AvatarFallback>
								</Avatar>
								<div className="flex-1 min-w-0 space-y-1">
									<div className="flex items-center justify-between">
										<h4 className="font-semibold truncate text-base">
											{conversation.leadName}
										</h4>
										{conversation.unreadCount > 0 && (
											<Badge variant="default" className="ml-2">
												{conversation.unreadCount}
											</Badge>
										)}
									</div>
									<p className="text-sm text-muted-foreground truncate">
										{conversation.email}
									</p>
									<div className="flex items-center gap-2 text-xs text-muted-foreground">
										<Badge
											variant={getBadgeVariant(conversation.status)}
											className="capitalize"
										>
											{conversation.status}
										</Badge>
										<span>•</span>
										<Badge variant="outline" className="text-xs">
											{conversation.source}
										</Badge>
									</div>
								</div>
							</div>

							<div className="mt-4 bg-muted/40 rounded-lg p-3 relative group-hover:bg-muted/60 transition-colors">
								<p className="text-sm line-clamp-2 leading-relaxed">
									{conversation.lastMessage}
								</p>
								<div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
									<Clock className="h-3 w-3" />
									{format(
										new Date(conversation.lastMessageDate),
										"MMM d, h:mm a"
									)}
								</div>
							</div>

							<div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
						</CardContent>
					</Card>
				))}
			</div>

			{filteredConversations.length === 0 && (
				<div className="flex flex-col items-center justify-center py-12 px-4">
					<MessageSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
					<h3 className="text-lg font-semibold mb-1">No Conversations Found</h3>
					<p className="text-sm text-muted-foreground text-center max-w-sm">
						{searchQuery
							? "Try adjusting your search or filters"
							: "Start a new conversation or adjust your filters"}
					</p>
				</div>
			)}
		</div>
	);
}
