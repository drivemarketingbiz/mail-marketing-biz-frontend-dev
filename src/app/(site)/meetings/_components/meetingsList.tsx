"use client";

import { Card } from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { format } from "date-fns";
import {
	Search,
	Filter,
	Download,
	CalendarIcon,
	Clock,
	Mail,
	Phone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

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

interface MeetingsListProps {
	meetings: Meeting[];
	isLoading: boolean;
}

export function MeetingsList({ meetings, isLoading }: MeetingsListProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<"upcoming" | "recent" | "contact">(
		"upcoming"
	);

	const filteredMeetings = meetings
		?.filter((meeting) => {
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

	const handleExportCSV = () => {
		// Create CSV header
		const csvHeader = [
			"Contact Name",
			"Contact Email",
			"Contact Phone",
			"Meeting Date",
			"Meeting Time",
			"Submitted At",
		].join(",");

		// Create CSV rows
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

		// Combine header and rows
		const csv = [csvHeader, ...csvRows].join("\n");

		// Create and trigger download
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

	if (isLoading) {
		return (
			<Card className="w-full">
				<div className="p-6">
					<div className="flex items-center justify-between mb-6">
						<Skeleton className="h-10 w-[300px]" />
						<div className="flex items-center gap-3">
							<Skeleton className="h-10 w-20" />
							<Skeleton className="h-10 w-28" />
						</div>
					</div>
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Status</TableHead>
									<TableHead>Date & Time</TableHead>
									<TableHead>Contact</TableHead>
									<TableHead>Contact Info</TableHead>
									<TableHead>Form Submitted</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{Array.from({ length: 5 }).map((_, index) => (
									<TableRow key={index}>
										<TableCell>
											<Skeleton className="h-6 w-20" />
										</TableCell>
										<TableCell>
											<div className="flex items-start gap-2">
												<Skeleton className="h-4 w-4 mt-0.5 rounded-full" />
												<div className="space-y-1 w-full">
													<Skeleton className="h-5 w-40" />
													<div className="flex items-center gap-1">
														<Skeleton className="h-3 w-3 rounded-full" />
														<Skeleton className="h-4 w-16" />
													</div>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<Skeleton className="h-5 w-32" />
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<div className="flex items-center gap-1">
													<Skeleton className="h-3 w-3 rounded-full" />
													<Skeleton className="h-4 w-28" />
												</div>
												<div className="flex items-center gap-1">
													<Skeleton className="h-3 w-3 rounded-full" />
													<Skeleton className="h-4 w-24" />
												</div>
											</div>
										</TableCell>
										<TableCell>
											<Skeleton className="h-5 w-36" />
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</Card>
		);
	}

	return (
		<Card className="w-full">
			<div className="p-6">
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

				{filteredMeetings.length === 0 ? (
					<div className="text-center py-8">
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
					<div className="rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Status</TableHead>
									<TableHead>Date & Time</TableHead>
									<TableHead>Contact</TableHead>
									<TableHead>Contact Info</TableHead>
									<TableHead>Form Submitted</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredMeetings.map((meeting) => {
									const status = getMeetingStatus(meeting.scheduledTime);

									return (
										<TableRow key={meeting.id}>
											<TableCell>
												<Badge
													variant={
														status === "completed"
															? "outline"
															: status === "today"
															? "destructive"
															: "default"
													}
												>
													{status === "completed"
														? "Completed"
														: status === "today"
														? "Today"
														: "Upcoming"}
												</Badge>
											</TableCell>
											<TableCell>
												<div className="flex items-start gap-2">
													<CalendarIcon className="h-4 w-4 mt-0.5 text-muted-foreground" />
													<div className="space-y-1">
														<div className="font-medium">
															{format(
																new Date(meeting.scheduledTime),
																"EEEE, MMMM d, yyyy"
															)}
														</div>
														<div className="text-sm text-muted-foreground flex items-center gap-1">
															<Clock className="h-3 w-3" />
															{format(
																new Date(meeting.scheduledTime),
																"h:mm a"
															)}
														</div>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<div className="font-medium">
													{meeting.contact.name}
												</div>
											</TableCell>
											<TableCell>
												<div className="space-y-1">
													{meeting.contact.email && (
														<div className="flex items-center gap-1 text-sm text-muted-foreground">
															<Mail className="h-3 w-3" />
															{meeting.contact.email}
														</div>
													)}
													{meeting.contact.phone && (
														<div className="flex items-center gap-1 text-sm text-muted-foreground">
															<Phone className="h-3 w-3" />
															{meeting.contact.phone}
														</div>
													)}
												</div>
											</TableCell>
											<TableCell>
												{format(
													new Date(meeting.submittedAt),
													"MMM d, yyyy h:mm a"
												)}
											</TableCell>
										</TableRow>
									);
								})}
							</TableBody>
						</Table>
					</div>
				)}
			</div>
		</Card>
	);
}
