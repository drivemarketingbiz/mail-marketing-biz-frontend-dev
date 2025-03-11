import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ContactList } from "@/interfaces/job";
import { RiContactsLine } from "react-icons/ri";
import { Filter, List, LayoutGrid, Search } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { useState } from "react";

interface ContactListCardProps {
	list: ContactList;
	selected: boolean;
	onSelect: () => void;
}

function ContactListCard({ list, selected, onSelect }: ContactListCardProps) {
	return (
		<div
			onClick={onSelect}
			className={cn(
				"p-3 flex items-start gap-3 cursor-pointer hover:bg-muted/50 transition-colors",
				selected && "bg-primary/5"
			)}
		>
			<div
				className={cn(
					"mt-1 h-5 w-5 rounded-full border-2 flex items-center justify-center",
					selected ? "border-primary bg-primary" : "border-muted-foreground"
				)}
			>
				{selected && (
					<svg
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="3"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="h-3 w-3 text-white"
					>
						<polyline points="20 6 9 17 4 12"></polyline>
					</svg>
				)}
			</div>
			<div className="flex-1">
				<div className="font-medium">{list.name}</div>
				<div className="text-sm text-muted-foreground">
					{list.contactsCount} contacts
				</div>
			</div>
		</div>
	);
}

interface RecipientSelectorProps {
	form: UseFormReturn<any>;
	contactLists: ContactList[] | undefined;
	isLoadingContactLists: boolean;
}

export function RecipientSelector({
	form,
	contactLists,
	isLoadingContactLists,
}: RecipientSelectorProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [viewMode, setViewMode] = useState<"list" | "grid">("list");
	const [sortOption, setSortOption] = useState<
		"newest" | "oldest" | "contacts" | "verified"
	>("newest");

	const filteredContactLists = contactLists
		? contactLists.filter((list) =>
				list.name.toLowerCase().includes(searchQuery.toLowerCase())
		  )
		: [];

	// Sort contact lists based on selected option
	const sortedContactLists = [...(filteredContactLists || [])].sort((a, b) => {
		switch (sortOption) {
			case "newest":
				return (
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
				);
			case "oldest":
				return (
					new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
				);
			case "contacts":
				return b.contactsCount - a.contactsCount;
			default:
				return 0;
		}
	});

	return (
		<Card className="p-6">
			<div className="flex items-center justify-between mb-6">
				<div>
					<h3 className="text-lg font-semibold">Recipients</h3>
					<p className="text-sm text-muted-foreground">
						Select who will receive your campaign
					</p>
				</div>
				<div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
					<RiContactsLine className="h-6 w-6 text-primary" />
				</div>
			</div>

			<FormField
				control={form.control}
				name="toEmail"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Select Contact List</FormLabel>
						<div className="space-y-4">
							<div className="flex items-center gap-2">
								<div className="relative flex-1">
									<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search contact lists..."
										className="pl-9"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
									/>
								</div>
								<div className="flex items-center border rounded-md">
									<Button
										type="button"
										variant={viewMode === "list" ? "secondary" : "ghost"}
										size="icon"
										className="h-10 w-10 rounded-none rounded-l-md"
										onClick={() => setViewMode("list")}
									>
										<List className="h-4 w-4" />
									</Button>
									<Button
										type="button"
										variant={viewMode === "grid" ? "secondary" : "ghost"}
										size="icon"
										className="h-10 w-10 rounded-none rounded-r-md"
										onClick={() => setViewMode("grid")}
									>
										<LayoutGrid className="h-4 w-4" />
									</Button>
								</div>
								<Button
									type="button"
									variant="outline"
									size="icon"
									className="h-10 w-10"
								>
									<Filter className="h-4 w-4" />
								</Button>
							</div>

							<FormControl>
								{isLoadingContactLists ? (
									<div className="space-y-2">
										<div className="w-full h-20 bg-gray-200 animate-pulse rounded-md" />
										<div className="w-full h-20 bg-gray-200 animate-pulse rounded-md" />
									</div>
								) : contactLists ? (
									<>
										{viewMode === "list" ? (
											<div className="border rounded-md">
												<div className="p-3 bg-muted/50 border-b flex items-center justify-between text-sm font-medium">
													<div>
														Contact Lists ({filteredContactLists.length})
													</div>
													{field.value && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => field.onChange(undefined)}
															className="h-7 text-xs"
															type="button"
														>
															Clear Selection
														</Button>
													)}
												</div>

												<div className="divide-y max-h-[400px] overflow-y-auto">
													{sortedContactLists.length > 0 ? (
														sortedContactLists.map((list) => (
															<ContactListCard
																key={list.id}
																list={list}
																selected={field.value === list.id}
																onSelect={() => field.onChange(list.id)}
															/>
														))
													) : (
														<div className="text-center py-8">
															<div className="flex flex-col items-center gap-2">
																<RiContactsLine className="h-8 w-8 text-muted-foreground" />
																<h3 className="font-medium">
																	No Results Found
																</h3>
																<p className="text-sm text-muted-foreground">
																	Try adjusting your search or filters
																</p>
															</div>
														</div>
													)}
												</div>

												{sortedContactLists.length > 10 && (
													<div className="p-2 border-t bg-muted/30 text-center text-sm text-muted-foreground">
														Showing {sortedContactLists.length} contact lists
													</div>
												)}
											</div>
										) : (
											<div className="space-y-4">
												<div className="flex items-center justify-between text-sm font-medium px-1">
													<div>
														Contact Lists ({filteredContactLists.length})
													</div>
													{field.value && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => field.onChange(undefined)}
															className="h-7 text-xs"
															type="button"
														>
															Clear Selection
														</Button>
													)}
												</div>

												{sortedContactLists.length > 0 ? (
													<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
														{sortedContactLists.map((list) => (
															<div
																key={list.id}
																onClick={() => field.onChange(list.id)}
																className={cn(
																	"relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200",
																	"hover:shadow-md hover:border-primary/50",
																	"group flex flex-col gap-4",
																	field.value === list.id
																		? "border-primary bg-primary/5"
																		: "border-gray-200"
																)}
															>
																<div
																	className={cn(
																		"absolute top-4 right-4 h-5 w-5 rounded-full border-2",
																		"flex items-center justify-center transition-colors duration-200",
																		field.value === list.id
																			? "border-primary bg-primary"
																			: "border-muted-foreground"
																	)}
																>
																	{field.value === list.id && (
																		<svg
																			xmlns="http://www.w3.org/2000/svg"
																			viewBox="0 0 24 24"
																			fill="none"
																			stroke="currentColor"
																			strokeWidth="3"
																			strokeLinecap="round"
																			strokeLinejoin="round"
																			className="h-3 w-3 text-white"
																		>
																			<polyline points="20 6 9 17 4 12"></polyline>
																		</svg>
																	)}
																</div>
																<div>
																	<h4 className="font-medium text-lg">
																		{list.name}
																	</h4>
																	<p className="text-sm text-muted-foreground">
																		{list.contactsCount} contacts
																	</p>
																</div>
															</div>
														))}
													</div>
												) : (
													<div className="text-center py-8 border rounded-md">
														<div className="flex flex-col items-center gap-2">
															<RiContactsLine className="h-8 w-8 text-muted-foreground" />
															<h3 className="font-medium">No Results Found</h3>
															<p className="text-sm text-muted-foreground">
																Try adjusting your search or filters
															</p>
														</div>
													</div>
												)}
											</div>
										)}
									</>
								) : (
									<div className="text-center p-4 border rounded-md">
										<p className="text-muted-foreground">
											No contact lists found. Please create a contact list
											first.
										</p>
									</div>
								)}
							</FormControl>
						</div>
						<FormMessage />
					</FormItem>
				)}
			/>
		</Card>
	);
}
