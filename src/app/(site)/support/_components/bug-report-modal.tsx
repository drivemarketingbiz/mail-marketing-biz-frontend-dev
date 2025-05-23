"use client";

import { useState } from "react";
import { Bug, Upload, X } from "lucide-react";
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

interface BugReportModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const priorities = [
	{ value: "low", label: "Low", color: "bg-blue-100 text-blue-700" },
	{ value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-700" },
	{ value: "high", label: "High", color: "bg-orange-100 text-orange-700" },
	{ value: "critical", label: "Critical", color: "bg-red-100 text-red-700" },
];

const categories = [
	"API Issue",
	"UI/UX Bug",
	"Performance Issue",
	"Authentication Problem",
	"Data Export Issue",
	"Email Verification Bug",
	"Billing Issue",
	"Other",
];

export default function BugReportModal({
	open,
	onOpenChange,
}: BugReportModalProps) {
	const [formData, setFormData] = useState({
		title: "",
		category: "",
		priority: "",
		description: "",
		stepsToReproduce: "",
		expectedBehavior: "",
		actualBehavior: "",
		environment: "",
	});
	const [attachments, setAttachments] = useState<File[]>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleInputChange = (field: string, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files || []);
		setAttachments((prev) => [...prev, ...files]);
	};

	const removeAttachment = (index: number) => {
		setAttachments((prev) => prev.filter((_, i) => i !== index));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		// TODO: Implement bug report submission
		console.log("Submitting bug report:", formData, attachments);

		// Simulate API call
		await new Promise((resolve) => setTimeout(resolve, 2000));

		setIsSubmitting(false);
		onOpenChange(false);

		// Reset form
		setFormData({
			title: "",
			category: "",
			priority: "",
			description: "",
			stepsToReproduce: "",
			expectedBehavior: "",
			actualBehavior: "",
			environment: "",
		});
		setAttachments([]);
	};

	const getPriorityBadge = (priority: string) => {
		const p = priorities.find((p) => p.value === priority);
		return p ? (
			<Badge className={`${p.color} border-0`}>{p.label}</Badge>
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
									{categories.map((category) => (
										<SelectItem key={category} value={category}>
											{category}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="priority">Priority *</Label>
							<Select
								value={formData.priority}
								onValueChange={(value) => handleInputChange("priority", value)}
								required
							>
								<SelectTrigger>
									<SelectValue placeholder="Select priority" />
								</SelectTrigger>
								<SelectContent>
									{priorities.map((priority) => (
										<SelectItem key={priority.value} value={priority.value}>
											<div className="flex items-center gap-2">
												<div
													className={`w-2 h-2 rounded-full ${
														priority.color.includes("blue")
															? "bg-blue-500"
															: priority.color.includes("yellow")
															? "bg-yellow-500"
															: priority.color.includes("orange")
															? "bg-orange-500"
															: "bg-red-500"
													}`}
												/>
												{priority.label}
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
							placeholder="Detailed description of the bug"
							value={formData.description}
							onChange={(e) => handleInputChange("description", e.target.value)}
							rows={3}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="stepsToReproduce">Steps to Reproduce *</Label>
						<Textarea
							id="stepsToReproduce"
							placeholder="1. Go to...&#10;2. Click on...&#10;3. See error..."
							value={formData.stepsToReproduce}
							onChange={(e) =>
								handleInputChange("stepsToReproduce", e.target.value)
							}
							rows={4}
							required
						/>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="expectedBehavior">Expected Behavior</Label>
							<Textarea
								id="expectedBehavior"
								placeholder="What should have happened?"
								value={formData.expectedBehavior}
								onChange={(e) =>
									handleInputChange("expectedBehavior", e.target.value)
								}
								rows={3}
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
								rows={3}
							/>
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="attachments">Attachments</Label>
						<div className="flex items-center gap-2">
							<Input
								id="attachments"
								type="file"
								multiple
								accept="image/*,.pdf,.txt,.log"
								onChange={handleFileUpload}
								className="hidden"
							/>
							<Button
								type="button"
								variant="outline"
								onClick={() => document.getElementById("attachments")?.click()}
							>
								<Upload className="h-4 w-4 mr-2" />
								Add Files
							</Button>
							<span className="text-sm text-muted-foreground">
								Screenshots, logs, or relevant files
							</span>
						</div>
						{attachments.length > 0 && (
							<div className="flex flex-wrap gap-2 mt-2">
								{attachments.map((file, index) => (
									<div
										key={index}
										className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1"
									>
										<span className="text-sm">{file.name}</span>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											className="h-4 w-4 p-0"
											onClick={() => removeAttachment(index)}
										>
											<X className="h-3 w-3" />
										</Button>
									</div>
								))}
							</div>
						)}
					</div>

					<div className="flex items-center justify-between pt-4 border-t">
						<div className="flex items-center gap-2">
							{formData.priority && getPriorityBadge(formData.priority)}
						</div>
						<div className="flex gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => onOpenChange(false)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? "Submitting..." : "Submit Bug Report"}
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
