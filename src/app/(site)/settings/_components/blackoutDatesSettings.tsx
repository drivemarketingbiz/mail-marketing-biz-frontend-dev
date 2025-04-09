"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Calendar as CalendarIcon, Trash2, Ban, Plus, X } from "lucide-react";
import { Response } from "@/interfaces/response";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface BlackoutDate {
	id: string;
	date: string;
	description: string;
}

export default function BlackoutDatesSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
	const [description, setDescription] = useState<string>("");
	const [isAddingDate, setIsAddingDate] = useState<boolean>(false);

	// Fetch blackout dates
	const { data: blackoutDatesResponse, refetch } = useApiQuery<
		Response<BlackoutDate[]>
	>(["blackout-dates"], "/settings/blackout-dates");

	const blackoutDates = blackoutDatesResponse?.data || [];

	// Add a new blackout date
	const { mutate: addBlackoutDate, isPending: isAddingBlackoutDate } =
		useApiMutation("/settings/blackout-dates", "POST", {
			onSuccess: () => {
				toast({
					title: "Blackout date added",
					description: "The blackout date has been added successfully.",
				});
				refetch();
				setSelectedDate(undefined);
				setDescription("");
				setIsAddingDate(false);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		});

	// Delete a blackout date
	const { mutate: deleteBlackoutDate, isPending: isDeletingBlackoutDate } =
		useApiMutation<{}, {}, { id: string }>(
			(params) => `/settings/blackout-dates/${params.id}`,
			"DELETE",
			{
				onSuccess: () => {
					toast({
						title: "Blackout date removed",
						description: "The blackout date has been removed successfully.",
					});
					refetch();
				},
				onError: (error) => {
					showErrorToast(error);
				},
			}
		);

	// Handle adding a new blackout date
	const handleAddBlackoutDate = () => {
		if (!selectedDate) {
			toast({
				title: "Select a date",
				description: "Please select a date to block out.",
				variant: "destructive",
			});
			return;
		}

		addBlackoutDate({
			params: {},
			body: {
				date: selectedDate.toISOString(),
				description: description.trim() || "Unavailable",
			},
		});
	};

	// Handle deleting a blackout date
	const handleDeleteBlackoutDate = (id: string) => {
		deleteBlackoutDate({
			params: { id },
			body: {},
		});
	};

	return (
		<Card className="border shadow-sm">
			<CardHeader className="pb-3">
				<div className="flex justify-between items-start">
					<div className="flex items-center gap-3">
						<div className="bg-destructive/10 p-2.5 rounded-lg">
							<Ban className="h-5 w-5 text-destructive" />
						</div>
						<div>
							<CardTitle className="text-base">Blackout Dates</CardTitle>
							<CardDescription className="mt-1">
								Set dates that will be unavailable in all calendars on your
								public forms
							</CardDescription>
						</div>
					</div>
				</div>
			</CardHeader>

			<Separator className="mb-4" />

			<CardContent className="pb-6 space-y-6">
				{isAddingDate ? (
					<div className="bg-muted/30 rounded-lg border p-4 space-y-4">
						<div className="flex justify-between items-center">
							<h3 className="font-medium text-sm flex items-center gap-2">
								<CalendarIcon className="h-4 w-4 text-primary" />
								Add Blackout Date
							</h3>
							<Button
								variant="ghost"
								size="icon"
								onClick={() => {
									setIsAddingDate(false);
									setSelectedDate(undefined);
									setDescription("");
								}}
							>
								<X className="h-4 w-4" />
							</Button>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="blackout-date">Select Date</Label>
								<Popover>
									<PopoverTrigger asChild>
										<Button
											variant="outline"
											className={cn(
												"w-full justify-start text-left font-normal",
												!selectedDate && "text-muted-foreground"
											)}
										>
											<CalendarIcon className="mr-2 h-4 w-4" />
											{selectedDate ? (
												format(selectedDate, "PPP")
											) : (
												<span>Pick a date</span>
											)}
										</Button>
									</PopoverTrigger>
									<PopoverContent className="w-auto p-0">
										<Calendar
											mode="single"
											selected={selectedDate}
											onSelect={setSelectedDate}
											initialFocus
											disabled={(date) => date < new Date()}
										/>
									</PopoverContent>
								</Popover>
							</div>

							<div className="space-y-2">
								<Label htmlFor="blackout-description">
									Description (Optional)
								</Label>
								<Input
									id="blackout-description"
									placeholder="Unavailable, Holiday, etc."
									value={description}
									onChange={(e) => setDescription(e.target.value)}
								/>
							</div>
						</div>

						<Button
							onClick={handleAddBlackoutDate}
							disabled={!selectedDate || isAddingBlackoutDate}
							className="mt-2 w-full sm:w-auto"
						>
							{isAddingBlackoutDate ? "Adding..." : "Add Blackout Date"}
						</Button>
					</div>
				) : (
					<Button
						variant="outline"
						className="flex items-center gap-2 w-full hover:bg-muted/30 transition-colors"
						onClick={() => setIsAddingDate(true)}
					>
						<Plus className="h-4 w-4" />
						Add Blackout Date
					</Button>
				)}

				{blackoutDates.length > 0 && (
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<h3 className="font-medium text-sm flex items-center gap-2">
								<CalendarIcon className="h-4 w-4 text-primary" />
								Your Blackout Dates
							</h3>
							<Badge variant="outline" className="bg-muted/30">
								{blackoutDates.length}{" "}
								{blackoutDates.length === 1 ? "date" : "dates"}
							</Badge>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
							{blackoutDates.map((blackoutDate) => (
								<div
									key={blackoutDate.id}
									className="flex items-center justify-between p-3 bg-muted/10 hover:bg-muted/20 rounded-lg border transition-colors"
								>
									<div className="flex items-center gap-3">
										<div className="p-2 rounded-md bg-primary/10">
											<CalendarIcon className="h-4 w-4 text-primary" />
										</div>
										<div>
											<p className="font-medium text-sm">
												{format(new Date(blackoutDate.date), "PPP")}
											</p>
											<p className="text-xs text-muted-foreground">
												{blackoutDate.description}
											</p>
										</div>
									</div>
									<Button
										variant="ghost"
										size="sm"
										className="text-destructive hover:text-destructive hover:bg-destructive/10"
										onClick={() => handleDeleteBlackoutDate(blackoutDate.id)}
										disabled={isDeletingBlackoutDate}
									>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							))}
						</div>
					</div>
				)}

				{blackoutDates.length === 0 && !isAddingDate && (
					<Alert className="bg-muted/30 border">
						<CalendarIcon className="h-4 w-4" />
						<AlertTitle>No blackout dates set</AlertTitle>
						<AlertDescription>
							You haven't set any blackout dates yet. Add dates you want to make
							unavailable on all your forms.
						</AlertDescription>
					</Alert>
				)}
			</CardContent>

			<CardFooter className="pt-0 pb-4 bg-muted/10 rounded-b-lg">
				<div className="flex items-center gap-2 text-xs text-muted-foreground">
					<Ban className="h-3.5 w-3.5 text-muted-foreground/70" />
					<p>
						Blackout dates will apply to all calendar fields in your public
						forms. Visitors will not be able to select these dates.
					</p>
				</div>
			</CardFooter>
		</Card>
	);
}
