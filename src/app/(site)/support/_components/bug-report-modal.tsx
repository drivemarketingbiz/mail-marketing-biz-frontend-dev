"use client";

import { useState } from "react";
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

interface BugReportModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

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

	const [formData, setFormData] = useState({
		title: "",
		category: TicketCategory.BUG_REPORT,
		severity: TicketSeverity.MEDIUM,
		description: "",
		stepsToReproduce: "",
		expectedBehavior: "",
		actualBehavior: "",
		environment: "",
	});

	const handleInputChange = (field: string, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Build comprehensive description
		let fullDescription = formData.description;

		if (formData.stepsToReproduce) {
			fullDescription += `\n\n**Steps to Reproduce:**\n${formData.stepsToReproduce}`;
		}

		if (formData.expectedBehavior) {
			fullDescription += `\n\n**Expected Behavior:**\n${formData.expectedBehavior}`;
		}

		if (formData.actualBehavior) {
			fullDescription += `\n\n**Actual Behavior:**\n${formData.actualBehavior}`;
		}

		if (formData.environment) {
			fullDescription += `\n\n**Environment:**\n${formData.environment}`;
		}

		createTicket({
			title: formData.title,
			description: fullDescription,
			category: formData.category,
			severity: formData.severity,
			type: TicketType.USER,
		});

		onOpenChange(false);

		// Reset form
		setFormData({
			title: "",
			category: TicketCategory.BUG_REPORT,
			severity: TicketSeverity.MEDIUM,
			description: "",
			stepsToReproduce: "",
			expectedBehavior: "",
			actualBehavior: "",
			environment: "",
		});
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

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="title">Bug Title *</Label>
							<Input
								id="title"
								placeholder="Brief description of the issue"
								value={formData.title}
								onChange={(e) => handleInputChange("title", e.target.value)}
								required
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="category">Category *</Label>
							<Select
								value={formData.category}
								onValueChange={(value) => handleInputChange("category", value)}
								required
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
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="severity">Severity *</Label>
							<Select
								value={formData.severity}
								onValueChange={(value) => handleInputChange("severity", value)}
								required
							>
								<SelectTrigger>
									<SelectValue placeholder="Select severity" />
								</SelectTrigger>
								<SelectContent>
									{severityOptions.map((severity) => (
										<SelectItem key={severity.value} value={severity.value}>
											<div className="flex items-center gap-2">
												<div
													className={`w-2 h-2 rounded-full ${
														severity.color.includes("blue")
															? "bg-blue-500"
															: severity.color.includes("yellow")
															? "bg-yellow-500"
															: severity.color.includes("orange")
															? "bg-orange-500"
															: "bg-red-500"
													}`}
												/>
												{severity.label}
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label htmlFor="environment">Environment</Label>
							<Input
								id="environment"
								placeholder="Browser, OS, device type"
								value={formData.environment}
								onChange={(e) =>
									handleInputChange("environment", e.target.value)
								}
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">Description *</Label>
						<Textarea
							id="description"
							placeholder="Describe the bug and its impact"
							value={formData.description}
							onChange={(e) => handleInputChange("description", e.target.value)}
							rows={3}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="stepsToReproduce">Steps to Reproduce</Label>
						<Textarea
							id="stepsToReproduce"
							placeholder="1. Go to...&#10;2. Click on...&#10;3. Scroll down to..."
							value={formData.stepsToReproduce}
							onChange={(e) =>
								handleInputChange("stepsToReproduce", e.target.value)
							}
							rows={3}
						/>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="expectedBehavior">Expected Behavior</Label>
							<Textarea
								id="expectedBehavior"
								placeholder="What should happen?"
								value={formData.expectedBehavior}
								onChange={(e) =>
									handleInputChange("expectedBehavior", e.target.value)
								}
								rows={2}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="actualBehavior">Actual Behavior</Label>
							<Textarea
								id="actualBehavior"
								placeholder="What actually happened?"
								value={formData.actualBehavior}
								onChange={(e) =>
									handleInputChange("actualBehavior", e.target.value)
								}
								rows={2}
							/>
						</div>
					</div>

					{formData.severity && (
						<div className="p-3 bg-muted/50 rounded-lg">
							<div className="flex items-center gap-2 mb-2">
								<span className="text-sm font-medium">Selected Severity:</span>
								{getSeverityBadge(formData.severity)}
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
