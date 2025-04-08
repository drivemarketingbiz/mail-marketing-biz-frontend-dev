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
import { Search, Filter, Download } from "lucide-react";
import { Submission } from "../../../../conversations/types";
import { ClipLoader } from "react-spinners";

interface FormSubmissionsListProps {
	submissions: Submission[];
	isLoading: boolean;
}

export function FormSubmissionsList({
	submissions,
	isLoading,
}: FormSubmissionsListProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

	const filteredSubmissions = submissions
		?.filter((submission) => {
			const searchLower = searchQuery.toLowerCase();
			const fieldsMatch = Object.entries(submission.data.fields).some(
				([key, field]) =>
					key.toLowerCase().includes(searchLower) ||
					field.value.toString().toLowerCase().includes(searchLower)
			);
			return fieldsMatch;
		})
		.sort((a, b) => {
			switch (sortBy) {
				case "newest":
					return (
						new Date(b.submittedAt).getTime() -
						new Date(a.submittedAt).getTime()
					);
				case "oldest":
					return (
						new Date(a.submittedAt).getTime() -
						new Date(b.submittedAt).getTime()
					);
				default:
					return 0;
			}
		});

	const handleExportCSV = () => {
		// Get all unique field names
		const allFields = new Set<string>();
		submissions.forEach((submission) => {
			Object.keys(submission.data.fields).forEach((field) =>
				allFields.add(field)
			);
		});

		// Create CSV header
		const fields = Array.from(allFields);
		const csvHeader = ["Submission Date", ...fields].join(",");

		// Create CSV rows
		const csvRows = submissions.map((submission) => {
			const date = format(
				new Date(submission.submittedAt),
				"yyyy-MM-dd HH:mm:ss"
			);
			const values = fields.map((field) => {
				const value = submission.data.fields[field]?.value || "";
				return `"${value.toString().replace(/"/g, '""')}"`;
			});
			return [date, ...values].join(",");
		});

		// Combine header and rows
		const csv = [csvHeader, ...csvRows].join("\n");

		// Create and trigger download
		const blob = new Blob([csv], { type: "text/csv" });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `form-submissions-${format(new Date(), "yyyy-MM-dd")}.csv`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.URL.revokeObjectURL(url);
	};

	if (isLoading) {
		return (
			<div className="flex h-full items-center justify-center">
				<ClipLoader size={30} color="hsl(var(--primary))" />
			</div>
		);
	}

	return (
		<Card>
			<div className="p-6">
				<div className="flex items-center justify-between mb-6">
					<div className="relative w-[300px]">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search submissions..."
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
								<DropdownMenuItem onClick={() => setSortBy("newest")}>
									Newest First
								</DropdownMenuItem>
								<DropdownMenuItem onClick={() => setSortBy("oldest")}>
									Oldest First
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
						<Button
							variant="outline"
							className="gap-2"
							onClick={handleExportCSV}
						>
							<Download className="h-4 w-4" />
							Export CSV
						</Button>
					</div>
				</div>

				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Submission Date</TableHead>
								{Object.keys(submissions[0]?.data.fields || {}).map((field) => (
									<TableHead key={field}>
										{(() => {
											// Check if field is an ISO date string
											if (
												typeof field === "string" &&
												field.includes("T") &&
												field.includes("Z") &&
												field.includes("-")
											) {
												try {
													const date = new Date(field);
													// Check if valid date
													if (!isNaN(date.getTime())) {
														return format(date, "MMM d, yyyy h:mm a");
													}
												} catch (e) {
													// If date parsing fails, fall back to original field
												}
											}
											return field;
										})()}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredSubmissions.map((submission) => (
								<TableRow key={submission.id}>
									<TableCell className="font-medium">
										{format(
											new Date(submission.submittedAt),
											"MMM d, yyyy h:mm a"
										)}
									</TableCell>
									{Object.keys(submissions[0]?.data.fields || {}).map(
										(field) => (
											<TableCell key={field}>
												{(() => {
													const fieldValue =
														submission.data.fields[field]?.value;
													const fieldType = submission.data.fields[field]?.type;

													// Check if it's a calendar type or looks like an ISO date string
													if (
														fieldType === "calendar" ||
														(typeof fieldValue === "string" &&
															fieldValue.includes("T") &&
															fieldValue.includes("Z"))
													) {
														try {
															const date = new Date(fieldValue as string);
															// Check if valid date
															if (!isNaN(date.getTime())) {
																return format(date, "MMM d, yyyy h:mm a");
															}
														} catch (e) {
															// If date parsing fails, fall back to string representation
														}
													}

													// Default case - return string representation
													return String(fieldValue);
												})()}
											</TableCell>
										)
									)}
								</TableRow>
							))}
							{filteredSubmissions.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={
											Object.keys(submissions[0]?.data.fields || {}).length + 2
										}
										className="h-24 text-center"
									>
										No submissions found
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			</div>
		</Card>
	);
}
