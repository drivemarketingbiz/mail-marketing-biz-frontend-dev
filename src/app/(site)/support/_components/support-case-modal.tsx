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

interface SupportCaseModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const priorities = [
	{ value: "low", label: "Low", color: "bg-blue-100 text-blue-700" },
	{ value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-700" },
	{ value: "high", label: "High", color: "bg-orange-100 text-orange-700" },
	{ value: "urgent", label: "Urgent", color: "bg-red-100 text-red-700" },
];

const categories = [
	"Account Setup",
	"Billing & Payments",
	"API Integration",
	"Email Verification",
	"Data Export",
	"Team Management",
	"Feature Request",
	"General Question",
	"Technical Support",
	"Other",
];

export default function SupportCaseModal({
	open,
	onOpenChange,
}: SupportCaseModalProps) {
	const [formData, setFormData] = useState({
		subject: "",
		category: "",
		priority: "medium",
		description: "",
		contactMethod: "email",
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

		// TODO: Implement support case submission
		console.log("Submitting support case:", formData, attachments);

		// Simulate API call
		await new Promise((resolve) => setTimeout(resolve, 2000));

		setIsSubmitting(false);
		onOpenChange(false);

		// Reset form
		setFormData({
			subject: "",
			category: "",
			priority: "medium",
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
										<SelectItem key={category} value={category}>
											{category}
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
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? "Creating Case..." : "Create Support Case"}
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
