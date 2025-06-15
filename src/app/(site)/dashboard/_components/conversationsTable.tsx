"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/dataTable";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Mail, Phone } from "lucide-react";

interface ConversationItem {
	id: string;
	type: "sms" | "email";
	contact: string;
	subject?: string;
	lastMessage: string;
	updatedAt: string;
	isActive: boolean;
}

const truncateText = (text: string, maxLength: number) => {
	return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};

const columns: ColumnDef<ConversationItem>[] = [
	{
		accessorKey: "type",
		header: "Type",
		cell: ({ row }) => {
			const type = row.original.type;
			return (
				<div className="flex items-center gap-2">
					{type === "sms" ? (
						<MessageSquare className="h-4 w-4 text-green-600" />
					) : (
						<Mail className="h-4 w-4 text-blue-600" />
					)}
					<span className="capitalize">{type}</span>
				</div>
			);
		},
	},
	{
		accessorKey: "contact",
		header: "Contact",
		cell: ({ row }) => {
			const conversation = row.original;
			const link =
				conversation.type === "sms"
					? `/conversations/${conversation.id}`
					: `/conversations/emails/${conversation.id}`;

			return (
				<Link href={link} className="hover:underline">
					{truncateText(conversation.contact, 30)}
				</Link>
			);
		},
	},
	{
		accessorKey: "subject",
		header: "Subject",
		cell: ({ row }) => {
			const subject = row.original.subject;
			return subject ? truncateText(subject, 40) : "-";
		},
	},
	{
		accessorKey: "lastMessage",
		header: "Last Message",
		cell: ({ row }) => {
			return truncateText(row.original.lastMessage, 50);
		},
	},
	{
		accessorKey: "updatedAt",
		header: "Updated",
		cell: ({ row }) => {
			return formatDate(new Date(row.original.updatedAt));
		},
	},
	{
		accessorKey: "isActive",
		header: "Status",
		cell: ({ row }) => {
			const isActive = row.original.isActive;
			return (
				<Badge variant={isActive ? "default" : "secondary"}>
					{isActive ? "Active" : "Inactive"}
				</Badge>
			);
		},
	},
];

export function ConversationsTable() {
	const [status, setStatus] = useState("active");
	const [type, setType] = useState("all");

	// Fetch SMS conversations
	const { data: smsConversations, isFetching: isFetchingSms } = useApiQuery<
		Response<any[]>
	>(["sms-conversations"], "/sms/conversations?includeLatestMessage=true");

	// Fetch email conversations
	const { data: emailConversations, isFetching: isFetchingEmail } = useApiQuery<
		Response<any[]>
	>(["email-conversations"], "/email-conversations?active=true");

	// Transform and combine conversations
	const allConversations: ConversationItem[] = [
		...(smsConversations?.data || []).map((conv: any) => ({
			id: conv.id,
			type: "sms" as const,
			contact: conv.contact?.name || conv.phoneNumber || "Unknown",
			lastMessage: conv.latestMessage?.content || "No messages",
			updatedAt: conv.updatedAt,
			isActive: conv.isActive,
		})),
		...(emailConversations?.data || []).map((conv: any) => ({
			id: conv.id,
			type: "email" as const,
			contact: conv.contact?.name || conv.emailAddress || "Unknown",
			subject: conv.subject,
			lastMessage: conv.lastMessagePreview || "No messages",
			updatedAt: conv.updatedAt,
			isActive: conv.isActive,
		})),
	];

	// Filter conversations
	const filteredData = allConversations.filter((conv) => {
		const statusMatch =
			status === "all" ||
			(status === "active" && conv.isActive) ||
			(status === "inactive" && !conv.isActive);

		const typeMatch = type === "all" || conv.type === type;

		return statusMatch && typeMatch;
	});

	const isLoading = isFetchingSms || isFetchingEmail;

	const refetch = () => {
		// Both queries will refetch automatically due to their keys
	};

	const filterComponent = (
		<div className="flex space-x-2">
			<Select value={type} onValueChange={setType}>
				<SelectTrigger className="w-[120px]">
					<SelectValue placeholder="Type" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Types</SelectItem>
					<SelectItem value="sms">SMS</SelectItem>
					<SelectItem value="email">Email</SelectItem>
				</SelectContent>
			</Select>
			<Select value={status} onValueChange={setStatus}>
				<SelectTrigger className="w-[120px]">
					<SelectValue placeholder="Status" />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="all">All Status</SelectItem>
					<SelectItem value="active">Active</SelectItem>
					<SelectItem value="inactive">Inactive</SelectItem>
				</SelectContent>
			</Select>
		</div>
	);

	return (
		<DataTable
			title="Conversations"
			columns={columns}
			data={filteredData}
			filterComponent={filterComponent}
			refresh={refetch}
			loading={isLoading}
		/>
	);
}
