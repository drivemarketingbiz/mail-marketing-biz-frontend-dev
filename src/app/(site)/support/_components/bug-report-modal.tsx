"use client";

import { Bug } from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useTickets } from "@/hooks/useTickets";
import {
	TicketCategory,
	TicketSeverity,
	TicketType,
} from "@/interfaces/ticket";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface BugReportModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const bugReportSchema = z.object({
	title: z
		.string()
		.min(5, "Title must be at least 5 characters")
		.max(500, "Title must be at most 500 characters"),
	category: z.nativeEnum(TicketCategory, {
		required_error: "Please select a category",
	}),
	severity: z.nativeEnum(TicketSeverity, {
		required_error: "Please select a severity",
	}),
	description: z.string().min(10, "Description must be at least 10 characters"),
	stepsToReproduce: z.string().optional(),
	expectedBehavior: z.string().optional(),
	actualBehavior: z.string().optional(),
	environment: z.string().optional(),
});

type BugReportForm = z.infer<typeof bugReportSchema>;

const severityOptions = [
	{
		value: TicketSeverity.LOW,
		label: "Low",
		color: "bg-blue-100 text-blue-700",
	},
	{
		value: TicketSeverity.MEDIUM,
		label: "Medium",
		color: "bg-yellow-100 text-yellow-700",
	},
	{
		value: TicketSeverity.HIGH,
		label: "High",
		color: "bg-orange-100 text-orange-700",
	},
	{
		value: TicketSeverity.CRITICAL,
		label: "Critical",
		color: "bg-red-100 text-red-700",
	},
];

const categoryOptions = [
	{ value: TicketCategory.BUG_REPORT, label: "Bug Report" },
	{ value: TicketCategory.TECHNICAL_ISSUE, label: "Technical Issue" },
	{ value: TicketCategory.FEATURE_REQUEST, label: "Feature Request" },
	{ value: TicketCategory.ACCOUNT_ISSUE, label: "Account Issue" },
	{ value: TicketCategory.BILLING_INQUIRY, label: "Billing Issue" },
	{ value: TicketCategory.SUPPORT_REQUEST, label: "General Support" },
	{ value: TicketCategory.OTHER, label: "Other" },
];

export default function BugReportModal({
	open,
	onOpenChange,
}: BugReportModalProps) {
	const { createTicket, isCreating } = useTickets();

	const {
		register,
		handleSubmit,
		formState: { errors },
		setValue,
		watch,
		reset,
	} = useForm<BugReportForm>({
		resolver: zodResolver(bugReportSchema),
		defaultValues: {
			title: "",
			category: TicketCategory.BUG_REPORT,
			severity: TicketSeverity.MEDIUM,
			description: "",
			stepsToReproduce: "",
			expectedBehavior: "",
			actualBehavior: "",
			environment: "",
		},
	});

	const watchedValues = watch();

	const onSubmit = async (data: BugReportForm) => {
		// Build comprehensive description
		let fullDescription = data.description;

		if (data.stepsToReproduce) {
			fullDescription += `\n\n**Steps to Reproduce:**\n${data.stepsToReproduce}`;
		}

		if (data.expectedBehavior) {
			fullDescription += `\n\n**Expected Behavior:**\n${data.expectedBehavior}`;
		}

		if (data.actualBehavior) {
			fullDescription += `\n\n**Actual Behavior:**\n${data.actualBehavior}`;
		}

		if (data.environment) {
			fullDescription += `\n\n**Environment:**\n${data.environment}`;
		}

		createTicket({
			title: data.title,
			description: fullDescription,
			category: data.category,
			severity: data.severity,
			type: TicketType.USER,
		});

		onOpenChange(false);

		// Reset form
		reset();
	};

	const getSeverityBadge = (severity: string) => {
		const severityOption = severityOptions.find((s) => s.value === severity);
		return severityOption ? (
			<Badge className={`${severityOption.color} border-0`}>
				{severityOption.label}
			</Badge>
		) : null;
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Bug className="h-5 w-5 text-red-500" />
						Report a Bug
					</DialogTitle>
					<DialogDescription>
						Help us improve by reporting any issues you've encountered. Please
						provide as much detail as possible.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="title">Bug Title *</Label>
							<Input
								id="title"
								placeholder="Brief description of the issue"
								{...register("title")}
							/>
							{errors.title && (
								<p className="text-sm text-red-500">{errors.title.message}</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="category">Category *</Label>
							<Select
								value={watchedValues.category}
								onValueChange={(value) =>
									setValue("category", value as TicketCategory)
								}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select category" />
								</SelectTrigger>
								<SelectContent>
									{categoryOptions.map((category) => (
										<SelectItem key={category.value} value={category.value}>
											{category.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{errors.category && (
								<p className="text-sm text-red-500">
									{errors.category.message}
								</p>
							)}
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="severity">Severity *</Label>
						<Select
							value={watchedValues.severity}
							onValueChange={(value) =>
								setValue("severity", value as TicketSeverity)
							}
						>
							<SelectTrigger>
								<SelectValue placeholder="How critical is this issue?" />
							</SelectTrigger>
							<SelectContent>
								{severityOptions.map((severity) => (
									<SelectItem key={severity.value} value={severity.value}>
										{severity.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						{errors.severity && (
							<p className="text-sm text-red-500">{errors.severity.message}</p>
						)}
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">Description *</Label>
						<Textarea
							id="description"
							placeholder="Describe the bug or issue you encountered. What happened and when did you first notice it?"
							{...register("description")}
							rows={4}
						/>
						{errors.description && (
							<p className="text-sm text-red-500">
								{errors.description.message}
							</p>
						)}
					</div>

					<div className="space-y-2">
						<Label htmlFor="stepsToReproduce">Steps to Reproduce</Label>
						<Textarea
							id="stepsToReproduce"
							placeholder="1. Go to...&#10;2. Click on...&#10;3. Scroll down to..."
							{...register("stepsToReproduce")}
							rows={3}
						/>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="expectedBehavior">Expected Behavior</Label>
							<Textarea
								id="expectedBehavior"
								placeholder="What should happen?"
								{...register("expectedBehavior")}
								rows={2}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="actualBehavior">Actual Behavior</Label>
							<Textarea
								id="actualBehavior"
								placeholder="What actually happened?"
								{...register("actualBehavior")}
								rows={2}
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="environment">Environment Details</Label>
						<Textarea
							id="environment"
							placeholder="Browser, operating system, device type, etc."
							{...register("environment")}
							rows={2}
						/>
					</div>

					{watchedValues.severity && (
						<div className="p-3 bg-muted/50 rounded-lg">
							<div className="flex items-center gap-2 mb-2">
								<span className="text-sm font-medium">Selected Severity:</span>
								{getSeverityBadge(watchedValues.severity)}
							</div>
						</div>
					)}

					<div className="flex justify-end gap-2 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={isCreating}>
							{isCreating ? "Submitting..." : "Submit Bug Report"}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
