import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { format } from "date-fns";
import { useState } from "react";
import {
	Search,
	Filter,
	MoreVertical,
	Eye,
	Copy,
	Pencil,
	Trash2,
	PlusIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SiFormstack } from "react-icons/si";
import { MdOutlineForum } from "react-icons/md";
import { TbActivityHeartbeat } from "react-icons/tb";
import { CalendarIcon } from "lucide-react";
import { LuLayoutTemplate } from "react-icons/lu";

interface Form {
	id: string;
	name: string;
	status: "active" | "draft" | "archived";
	totalSubmissions: number;
	conversionRate: number;
	createdAt: string;
	updatedAt: string;
}

export function FormsList() {
	const [searchQuery, setSearchQuery] = useState("");
	const [statusFilter, setStatusFilter] = useState<string[]>([]);
	const [sortBy, setSortBy] = useState<
		"newest" | "oldest" | "submissions" | "conversion"
	>("newest");

	const { data: forms, isFetching } = useApiQuery<Response<Form[]>>(
		["forms"],
		"/forms"
	);

	const filteredForms = forms?.data
		?.filter((form) => {
			const matchesSearch = form.name
				.toLowerCase()
				.includes(searchQuery.toLowerCase());
			const matchesStatus =
				statusFilter.length === 0 || statusFilter.includes(form.status);
			return matchesSearch && matchesStatus;
		})
		.sort((a, b) => {
			switch (sortBy) {
				case "newest":
					return (
						new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
					);
				case "oldest":
					return (
						new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
					);
				case "submissions":
					return b.totalSubmissions - a.totalSubmissions;
				case "conversion":
					return b.conversionRate - a.conversionRate;
				default:
					return 0;
			}
		});

	const getStatusColor = (status: string) => {
		switch (status) {
			case "active":
				return "bg-green-500/10 text-green-500";
			case "draft":
				return "bg-yellow-500/10 text-yellow-500";
			case "archived":
				return "bg-gray-500/10 text-gray-500";
			default:
				return "bg-gray-500/10 text-gray-500";
		}
	};

	return (
		<div className="w-full">
			<Card className="border-none">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h2 className="text-2xl font-semibold tracking-tight">
							Your Forms
						</h2>
						<p className="text-sm text-muted-foreground">
							Manage and track all your lead capture forms
						</p>
					</div>
					<div className="flex items-center gap-3">
						<div className="relative w-[300px]">
							<Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Search forms..."
								className="pl-9"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
							/>
						</div>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="outline" className="gap-2">
									<Filter className="h-4 w-4" />
									Filter
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-[200px]">
								<div className="p-2">
									<div className="text-sm font-medium mb-2">Status</div>
									{["active", "draft", "archived"].map((status) => (
										<div
											key={status}
											className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted rounded-sm cursor-pointer"
											onClick={() => {
												setStatusFilter((prev) =>
													prev.includes(status)
														? prev.filter((s) => s !== status)
														: [...prev, status]
												);
											}}
										>
											<div
												className={cn(
													"w-2 h-2 rounded-full",
													status === "active" && "bg-green-500",
													status === "draft" && "bg-yellow-500",
													status === "archived" && "bg-gray-500"
												)}
											/>
											<span className="capitalize">{status}</span>
										</div>
									))}
									<div className="h-px bg-border my-2" />
									<div className="text-sm font-medium mb-2">Sort By</div>
									{[
										{ value: "newest", label: "Newest" },
										{ value: "oldest", label: "Oldest" },
										{ value: "submissions", label: "Most Submissions" },
										{ value: "conversion", label: "Best Converting" },
									].map((option) => (
										<div
											key={option.value}
											className="px-2 py-1.5 hover:bg-muted rounded-sm cursor-pointer"
											onClick={() => setSortBy(option.value as any)}
										>
											{option.label}
										</div>
									))}
								</div>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
					{isFetching ? (
						Array(6)
							.fill(0)
							.map((_, i) => (
								<div
									key={i}
									className="h-[260px] rounded-xl border bg-card/50 animate-pulse"
								/>
							))
					) : filteredForms?.length === 0 ? (
						<div className="col-span-full flex flex-col items-center justify-center py-12 px-4 border rounded-xl bg-card">
							<div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
								<LuLayoutTemplate className="w-8 h-8" />
							</div>
							<h3 className="text-lg font-semibold mb-2">No Forms Found</h3>
							<p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
								{searchQuery || statusFilter.length > 0
									? "Try adjusting your search or filters to find what you're looking for"
									: "Get started by creating your first lead capture form"}
							</p>
							<Link href="/lead-forms/builder">
								<Button className="gap-2">
									<PlusIcon className="h-4 w-4" />
									Create Your First Form
								</Button>
							</Link>
						</div>
					) : (
						filteredForms?.map((form) => (
							<div
								key={form.id}
								className="group relative overflow-hidden rounded-xl border bg-card transition-all duration-200"
							>
								{/* Top Pattern */}
								<div className="absolute inset-x-0 top-0 h-[100px] bg-gradient-to-br from-primary/5 via-primary/10 to-transparent" />

								<div className="relative p-6 flex flex-col h-[260px]">
									{/* Header Section with Icon, Title, and Status */}
									<div className="flex items-start gap-4">
										<div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
											<SiFormstack className="h-6 w-6" />
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-center justify-between">
												<h4 className="font-semibold text-lg truncate">
													{form.name}
												</h4>
												<Badge
													variant="secondary"
													className={cn(
														"shrink-0 capitalize",
														getStatusColor(form.status)
													)}
												>
													{form.status}
												</Badge>
											</div>
											<div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
												<CalendarIcon className="h-3 w-3" />
												<span>
													{format(new Date(form.createdAt), "MMM d, yyyy")}
												</span>
											</div>
										</div>
									</div>

									{/* Stats Grid */}
									<div className="grid grid-cols-2 gap-4 mt-6">
										<div className="space-y-1 p-3 rounded-lg bg-muted/50">
											<div className="text-2xl font-semibold">
												{form.totalSubmissions}
											</div>
											<div className="text-xs text-muted-foreground flex items-center gap-1">
												<MdOutlineForum className="h-3 w-3" />
												Submissions
											</div>
										</div>
										<div className="space-y-1 p-3 rounded-lg bg-muted/50">
											<div className="text-2xl font-semibold">
												{form.conversionRate}%
											</div>
											<div className="text-xs text-muted-foreground flex items-center gap-1">
												<TbActivityHeartbeat className="h-3 w-3" />
												Conversion
											</div>
										</div>
									</div>

									{/* Action Bar */}
									<div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-background to-background/50">
										<div className="flex items-center gap-2">
											<Link href={`/lead-forms/${form.id}`} className="flex-1">
												<Button size="sm" className="w-full gap-2">
													<Eye className="h-4 w-4" />
													View Form
												</Button>
											</Link>
											<Link
												href={`/lead-forms/${form.id}/edit`}
												className="flex-1"
											>
												<Button
													variant="outline"
													size="sm"
													className="w-full gap-2"
												>
													<Pencil className="h-4 w-4" />
													Edit Form
												</Button>
											</Link>
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button variant="outline" size="sm" className="gap-2">
														<MoreVertical className="h-4 w-4" />
														Actions
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" className="w-[160px]">
													<DropdownMenuItem>
														<Eye className="h-4 w-4 mr-2" />
														Preview
													</DropdownMenuItem>
													<DropdownMenuItem>
														<Copy className="h-4 w-4 mr-2" />
														Share Link
													</DropdownMenuItem>
													<DropdownMenuItem className="text-destructive">
														<Trash2 className="h-4 w-4 mr-2" />
														Delete Form
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</div>
									</div>
								</div>
							</div>
						))
					)}
				</div>
			</Card>
		</div>
	);
}
