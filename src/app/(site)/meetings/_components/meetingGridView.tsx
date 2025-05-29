"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import {
	CalendarIcon,
	Clock,
	Mail,
	Phone,
	Search,
	Filter,
	Download,
	MoreVertical,
	ExternalLink,
} from "lucide-react";

interface Meeting {
	id: string;
	formId: string;
	submittedAt: string;
	scheduledTime: string;
	contact: {
		name: string;
		email: string;
		phone: string;
	};
	allFields: Record<
		string,
		{ type: string; value: string | string[] | boolean | number }
	>;
}

interface MeetingGridViewProps {
	meetings: Meeting[];
	isLoading: boolean;
}

export function MeetingGridView({ meetings, isLoading }: MeetingGridViewProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<"upcoming" | "recent" | "contact">(
		"upcoming"
	);

	// Filter and sort meetings
	const filteredMeetings = useMemo(() => {
		if (!meetings) return [];

		return meetings
			.filter((meeting) => {
				const searchLower = searchQuery.toLowerCase();
				return (
					meeting.contact.name.toLowerCase().includes(searchLower) ||
					meeting.contact.email.toLowerCase().includes(searchLower) ||
					meeting.contact.phone.toLowerCase().includes(searchLower) ||
					format(new Date(meeting.scheduledTime), "PPP 'at' h:mm a")
						.toLowerCase()
						.includes(searchLower)
				);
			})
			.sort((a, b) => {
				const dateA = new Date(a.scheduledTime);
				const dateB = new Date(b.scheduledTime);

				switch (sortBy) {
					case "upcoming":
						return dateA.getTime() - dateB.getTime();
					case "recent":
						return dateB.getTime() - dateA.getTime();
					case "contact":
						return a.contact.name.localeCompare(b.contact.name);
					default:
						return 0;
				}
			});
	}, [meetings, searchQuery, sortBy]);

	// Get meeting status
	const getMeetingStatus = (scheduledTime: string) => {
		const meetingDate = new Date(scheduledTime);
		const now = new Date();

		if (meetingDate < now) {
			return "completed";
		} else {
			// If meeting is scheduled for today
			if (
				meetingDate.getDate() === now.getDate() &&
				meetingDate.getMonth() === now.getMonth() &&
				meetingDate.getFullYear() === now.getFullYear()
			) {
				return "today";
			}
			return "upcoming";
		}
	};

	// Handle CSV export
	const handleExportCSV = () => {
		const csvHeader = [
			"Contact Name",
			"Contact Email",
			"Contact Phone",
			"Meeting Date",
			"Meeting Time",
			"Submitted At",
		].join(",");

		const csvRows = meetings.map((meeting) => {
			const meetingDate = new Date(meeting.scheduledTime);

			return [
				`"${meeting.contact.name.replace(/"/g, '""')}"`,
				`"${meeting.contact.email.replace(/"/g, '""')}"`,
				`"${meeting.contact.phone.replace(/"/g, '""')}"`,
				`"${format(meetingDate, "yyyy-MM-dd")}"`,
				`"${format(meetingDate, "HH:mm:ss")}"`,
				`"${format(new Date(meeting.submittedAt), "yyyy-MM-dd HH:mm:ss")}"`,
			].join(",");
		});

		const csv = [csvHeader, ...csvRows].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `meetings-${format(new Date(), "yyyy-MM-dd")}.csv`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.URL.revokeObjectURL(url);
	};

	if (isLoading) {
		return (
			<div className="w-full">
				<div className="flex items-center justify-between mb-6">
					<Skeleton className="h-10 w-[300px]" />
					<div className="flex items-center gap-3">
						<Skeleton className="h-10 w-20" />
						<Skeleton className="h-10 w-28" />
					</div>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{Array.from({ length: 6 }).map((_, index) => (
						<Skeleton key={index} className="h-48 w-full rounded-lg" />
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="w-full">
			{/* Controls */}
			<div className="flex items-center justify-between mb-6">
				<div className="relative w-[300px]">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
					<Input
						placeholder="Search meetings..."
						className="pl-9"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
					/>
				</div>
				<div className="flex items-center gap-3">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline" className="gap-2">
								<Filter className="h-4 w-4" />
								Sort
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuItem onClick={() => setSortBy("upcoming")}>
								Upcoming First
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setSortBy("recent")}>
								Recent First
							</DropdownMenuItem>
							<DropdownMenuItem onClick={() => setSortBy("contact")}>
								By Contact Name
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<Button
						variant="outline"
						className="gap-2"
						onClick={handleExportCSV}
						disabled={meetings.length === 0}
					>
						<Download className="h-4 w-4" />
						Export CSV
					</Button>
				</div>
			</div>

			{/* Grid */}
			{filteredMeetings.length === 0 ? (
				<div className="text-center py-12">
					<CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-3" />
					<h3 className="text-lg font-medium">
						{searchQuery ? "No meetings found" : "No meetings scheduled"}
					</h3>
					<p className="text-sm text-muted-foreground mt-1">
						{searchQuery
							? "Try adjusting your search criteria"
							: "When meetings are scheduled through your forms, they will appear here."}
					</p>
				</div>
			) : (
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
					{filteredMeetings.map((meeting) => {
						const status = getMeetingStatus(meeting.scheduledTime);

						return (
							<Card
								key={meeting.id}
								className="p-4 hover:shadow-md transition-shadow"
							>
								<div className="space-y-4">
									{/* Header */}
									<div className="flex items-start justify-between">
										<Badge
											variant={
												status === "completed"
													? "outline"
													: status === "today"
													? "destructive"
													: "default"
											}
											className="text-xs"
										>
											{status === "completed"
												? "Completed"
												: status === "today"
												? "Today"
												: "Upcoming"}
										</Badge>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button variant="ghost" size="sm">
													<MoreVertical className="h-4 w-4" />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent align="end">
												<DropdownMenuItem>
													<ExternalLink className="h-4 w-4 mr-2" />
													View Details
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</div>

									{/* Meeting Info */}
									<div className="space-y-3">
										<div>
											<h3 className="font-medium text-lg leading-tight">
												{meeting.contact.name}
											</h3>
										</div>

										{/* Date and Time */}
										<div className="flex items-center gap-2 text-muted-foreground">
											<CalendarIcon className="h-4 w-4 flex-shrink-0" />
											<div className="min-w-0">
												<div className="text-sm font-medium text-foreground">
													{format(
														new Date(meeting.scheduledTime),
														"EEEE, MMMM d, yyyy"
													)}
												</div>
												<div className="text-xs flex items-center gap-1">
													<Clock className="h-3 w-3" />
													{format(new Date(meeting.scheduledTime), "h:mm a")}
												</div>
											</div>
										</div>

										{/* Contact Information */}
										<div className="space-y-2">
											{meeting.contact.email && (
												<div className="flex items-center gap-2 text-sm text-muted-foreground">
													<Mail className="h-3 w-3 flex-shrink-0" />
													<span className="truncate">
														{meeting.contact.email}
													</span>
												</div>
											)}
											{meeting.contact.phone && (
												<div className="flex items-center gap-2 text-sm text-muted-foreground">
													<Phone className="h-3 w-3 flex-shrink-0" />
													<span>{meeting.contact.phone}</span>
												</div>
											)}
										</div>
									</div>

									{/* Footer */}
									<div className="pt-3 border-t text-xs text-muted-foreground">
										Form submitted:{" "}
										{format(
											new Date(meeting.submittedAt),
											"MMM d, yyyy h:mm a"
										)}
									</div>
								</div>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
