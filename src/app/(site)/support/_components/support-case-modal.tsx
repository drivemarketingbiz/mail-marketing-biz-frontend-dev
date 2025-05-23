"use client";

import { FileText } from "lucide-react";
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
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
	TicketCategory,
	TicketSeverity,
	TicketType,
	CreateTicketRequest,
	Ticket,
} from "@/interfaces/ticket";
import { Response } from "@/interfaces/response";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface SupportCaseModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const supportCaseSchema = z.object({
	title: z
		.string()
		.min(5, "Title must be at least 5 characters")
		.max(500, "Title must be at most 500 characters"),
	category: z.nativeEnum(TicketCategory, {
		required_error: "Please select a category",
	}),
	severity: z.nativeEnum(TicketSeverity).optional(),
	description: z.string().min(10, "Description must be at least 10 characters"),
});

type SupportCaseForm = z.infer<typeof supportCaseSchema>;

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
	{ value: TicketCategory.ACCOUNT_ISSUE, label: "Account & Setup" },
	{ value: TicketCategory.BILLING_INQUIRY, label: "Billing & Payments" },
	{ value: TicketCategory.TECHNICAL_ISSUE, label: "Technical Support" },
	{ value: TicketCategory.FEATURE_REQUEST, label: "Feature Request" },
	{ value: TicketCategory.BUG_REPORT, label: "Bug Report" },
	{ value: TicketCategory.SUPPORT_REQUEST, label: "General Support" },
	{ value: TicketCategory.OTHER, label: "Other" },
];

export default function SupportCaseModal({
	open,
	onOpenChange,
}: SupportCaseModalProps) {
	const queryClient = useQueryClient();
	const { toast } = useToast();

	const {
		register,
		handleSubmit,
		formState: { errors },
		setValue,
		watch,
		reset,
	} = useForm<SupportCaseForm>({
		resolver: zodResolver(supportCaseSchema),
		defaultValues: {
			title: "",
			category: TicketCategory.SUPPORT_REQUEST,
			severity: TicketSeverity.MEDIUM,
			description: "",
		},
	});

	const watchedValues = watch();

	const { mutate: createTicket, isPending: isCreating } = useApiMutation<
		Response<Ticket>,
		CreateTicketRequest,
		{}
	>("/tickets", "POST", {
		onSuccess: () => {
			toast({
				title: "Success",
				description: "Ticket created successfully",
			});
			queryClient.invalidateQueries({ queryKey: ["tickets"] });
			queryClient.invalidateQueries({ queryKey: ["ticket-analytics"] });
			onOpenChange(false);
			reset();
		},
		onError: (error) => {
			toast({
				title: "Error",
				description: `Failed to create ticket: ${
					error.response?.data?.meta?.errors?.[0] || error.message
				}`,
				variant: "destructive",
			});
		},
	});

	const onSubmit = (data: SupportCaseForm) => {
		let fullDescription = data.description;

		createTicket({
			params: {},
			body: {
				title: data.title,
				description: fullDescription,
				category: data.category,
				severity: data.severity || TicketSeverity.MEDIUM,
				type: TicketType.USER,
			},
		});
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

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
					<div className="space-y-2">
						<Label htmlFor="title">Subject</Label>
						<Input
							id="title"
							placeholder="Brief summary of your issue or question"
							{...register("title")}
						/>
						{errors.title && (
							<p className="text-sm text-red-500">{errors.title.message}</p>
						)}
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="category">Category</Label>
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
									{categories.map((category) => (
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

						<div className="space-y-2">
							<Label htmlFor="severity">Priority</Label>
							<Select
								value={watchedValues.severity}
								onValueChange={(value) =>
									setValue("severity", value as TicketSeverity)
								}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select priority" />
								</SelectTrigger>
								<SelectContent>
									{priorities.map((priority) => (
										<SelectItem key={priority.value} value={priority.value}>
											{priority.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{errors.severity && (
								<p className="text-sm text-red-500">
									{errors.severity.message}
								</p>
							)}
						</div>
					</div>

					<div className="space-y-2">
						<Label htmlFor="description">Description</Label>
						<Textarea
							id="description"
							placeholder="Please provide detailed information about your issue or question. Include any relevant context, error messages, or specific steps you've taken."
							{...register("description")}
							rows={6}
						/>
						{errors.description && (
							<p className="text-sm text-red-500">
								{errors.description.message}
							</p>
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

					<div className="flex justify-between items-center pt-4">
						<div className="flex items-center gap-2">
							{watchedValues.severity &&
								getPriorityBadge(watchedValues.severity)}
							{watchedValues.category && (
								<Badge variant="outline">{watchedValues.category}</Badge>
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
							<Button type="submit" disabled={isCreating} loading={isCreating}>
								Create Support Case
							</Button>
						</div>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
