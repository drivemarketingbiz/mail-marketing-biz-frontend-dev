"use client";

import { useState } from "react";
import { FileText, Upload, X } from "lucide-react";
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

interface SupportCaseModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const priorities = [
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
		label: "Urgent",
		color: "bg-red-100 text-red-700",
	},
];

const categories = [
	{ value: TicketCategory.ACCOUNT_ISSUE, label: "Account Setup" },
	{ value: TicketCategory.BILLING_INQUIRY, label: "Billing & Payments" },
	{ value: TicketCategory.TECHNICAL_ISSUE, label: "API Integration" },
	{ value: TicketCategory.TECHNICAL_ISSUE, label: "Email Verification" },
	{ value: TicketCategory.SUPPORT_REQUEST, label: "Data Export" },
	{ value: TicketCategory.ACCOUNT_ISSUE, label: "Team Management" },
	{ value: TicketCategory.FEATURE_REQUEST, label: "Feature Request" },
	{ value: TicketCategory.SUPPORT_REQUEST, label: "General Question" },
	{ value: TicketCategory.TECHNICAL_ISSUE, label: "Technical Support" },
	{ value: TicketCategory.OTHER, label: "Other" },
];

export default function SupportCaseModal({
	open,
	onOpenChange,
}: SupportCaseModalProps) {
	const { createTicket, isCreating } = useTickets();

	const [formData, setFormData] = useState({
		subject: "",
		category: TicketCategory.SUPPORT_REQUEST,
		priority: TicketSeverity.MEDIUM,
		description: "",
		contactMethod: "email",
	});
	const [attachments, setAttachments] = useState<File[]>([]);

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

		// Build comprehensive description
		let fullDescription = formData.description;

		if (formData.contactMethod && formData.contactMethod !== "email") {
			fullDescription += `\n\n**Preferred Contact Method:** ${formData.contactMethod}`;
		}

		if (attachments.length > 0) {
			fullDescription += `\n\n**Attachments:** ${attachments
				.map((f) => f.name)
				.join(", ")}`;
		}

		createTicket({
			title: formData.subject,
			description: fullDescription,
			category: formData.category,
			severity: formData.priority,
			type: TicketType.USER,
		});

		onOpenChange(false);

		// Reset form
		setFormData({
			subject: "",
			category: TicketCategory.SUPPORT_REQUEST,
			priority: TicketSeverity.MEDIUM,
			description: "",
			contactMethod: "email",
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
						<FileText className="h-5 w-5 text-primary" />
						Create Support Case
					</DialogTitle>
					<DialogDescription>
						Get help with your account, billing, or any questions you have. Our
						support team will respond within 2 hours.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-2">
						<Label htmlFor="subject">Subject *</Label>
						<Input
							id="subject"
							placeholder="Brief summary of your issue or question"
							value={formData.subject}
							onChange={(e) => handleInputChange("subject", e.target.value)}
							required
						/>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="category">Category *</Label>
							<Select
								value={formData.category}
								onValueChange={(value) => handleInputChange("category", value)}
								required
							>
								<SelectTrigger>
									<SelectValue placeholder="What is this about?" />
								</SelectTrigger>
								<SelectContent>
									{categories.map((category) => (
										<SelectItem key={category.value} value={category.value}>
											{category.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-2">
							<Label htmlFor="priority">Priority</Label>
							<Select
								value={formData.priority}
								onValueChange={(value) => handleInputChange("priority", value)}
							>
								<SelectTrigger>
									<SelectValue />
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
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">Description *</Label>
						<Textarea
							id="description"
							placeholder="Please provide detailed information about your issue or question. Include any relevant context, error messages, or specific steps you've taken."
							value={formData.description}
							onChange={(e) => handleInputChange("description", e.target.value)}
							rows={6}
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="contactMethod">Preferred Contact Method</Label>
						<Select
							value={formData.contactMethod}
							onValueChange={(value) =>
								handleInputChange("contactMethod", value)
							}
						>
							<SelectTrigger>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="email">Email</SelectItem>
								<SelectItem value="chat">Live Chat</SelectItem>
								<SelectItem value="phone">Phone Call</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="space-y-2">
						<Label htmlFor="attachments">Attachments</Label>
						<div className="flex items-center gap-2">
							<Input
								id="attachments"
								type="file"
								multiple
								accept="image/*,.pdf,.txt,.log,.csv,.xlsx"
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
								Screenshots, documents, or relevant files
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

					<div className="bg-blue-50 rounded-lg p-4">
						<h4 className="font-medium text-sm mb-2">What happens next?</h4>
						<ul className="text-sm text-muted-foreground space-y-1">
							<li>• You'll receive a case number via email</li>
							<li>• Our support team will review your case</li>
							<li>• We'll respond within 2 hours during business hours</li>
							<li>• You can track progress in your support dashboard</li>
						</ul>
					</div>

					<div className="flex items-center justify-between pt-4 border-t">
						<div className="flex items-center gap-2">
							{formData.priority && getPriorityBadge(formData.priority)}
							{formData.category && (
								<Badge variant="outline">{formData.category}</Badge>
							)}
						</div>
						<div className="flex gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={() => onOpenChange(false)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={isCreating}>
								{isCreating ? "Creating Case..." : "Create Support Case"}
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
