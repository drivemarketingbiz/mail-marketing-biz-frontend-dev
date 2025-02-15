"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ArrowRight, Clock, MessageSquare } from "lucide-react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Conversation } from "../conversations/types";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function ActiveConversationsList() {
	const router = useRouter();

	const { data: conversationsData, isFetching } = useApiQuery<
		Response<Conversation[]>
	>(["active-conversations"], "/sms/conversations?includeLatestMessage=true");

	if (isFetching) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="text-2xl font-semibold tracking-tight">
							Active Conversations
						</h2>
						<p className="text-sm text-muted-foreground">
							Loading conversations...
						</p>
					</div>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
					{Array(4)
						.fill(0)
						.map((_, i) => (
							<Card
								key={i}
								className="group relative overflow-hidden animate-pulse"
							>
								<div className="h-[200px] bg-muted" />
							</Card>
						))}
				</div>
			</div>
		);
	}

	if (
		!isFetching &&
		(!conversationsData?.data || conversationsData.data.length === 0)
	) {
		return (
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h2 className="text-2xl font-semibold tracking-tight">
							Active Conversations
						</h2>
						<p className="text-sm text-muted-foreground">
							Manage and track your lead conversations
						</p>
					</div>
				</div>

				<Card className="w-full">
					<div className="flex flex-col items-center justify-center py-12 px-4">
						<div className="p-4 rounded-full bg-primary/10 text-primary mb-4">
							<MessageSquare className="w-8 h-8" />
						</div>
						<h3 className="text-lg font-semibold mb-2">
							No Active Conversations
						</h3>
						<p className="text-sm text-muted-foreground text-center max-w-sm mb-6">
							When leads start engaging with your forms, their conversations
							will appear here
						</p>
						<Link href="/lead-forms/builder">
							<Button variant="outline" className="gap-2">
								<ArrowRight className="h-4 w-4" />
								Create a Form to Get Started
							</Button>
						</Link>
					</div>
				</Card>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h2 className="text-2xl font-semibold tracking-tight">
						Active Conversations
					</h2>
					<p className="text-sm text-muted-foreground">
						Manage and track your lead conversations
					</p>
				</div>

				<Button
					variant="default"
					onClick={() => router.push("/lead-forms/conversations")}
					icon={<ArrowRight className="h-4 w-4" />}
				>
					View All Conversations
				</Button>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
				{conversationsData?.data.map((conversation) => (
					<Card
						key={conversation.id}
						className="group relative overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer"
						onClick={() => {
							router.push(`/lead-forms/conversations/${conversation.id}`);
						}}
					>
						<div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/40 via-primary/60 to-primary/40" />
						<CardContent className="p-5">
							<div className="flex items-center gap-4">
								<Avatar className="h-12 w-12 border-2 border-background ring-2 ring-muted">
									<AvatarFallback className="bg-gradient-to-br from-primary/10 to-primary/30 text-primary">
										{conversation.phoneNumber
											.split(" ")
											.map((n) => n[0])
											.join("")}
									</AvatarFallback>
								</Avatar>
								<h4 className="font-semibold truncate text-base">
									{conversation.phoneNumber}
								</h4>
							</div>

							<div className="mt-4 bg-muted/40 rounded-lg p-3 relative group-hover:bg-muted/60 transition-colors">
								<p className="text-sm line-clamp-2 leading-relaxed">
									{conversation.latestMessage?.content}
								</p>
								<div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
									<Clock className="h-3 w-3" />
									{format(new Date(conversation.updatedAt), "MMM d, h:mm a")}
								</div>
							</div>

							<div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-background to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
						</CardContent>
					</Card>
				))}
			</div>

			{conversationsData?.data.length === 0 && (
				<div className="flex flex-col items-center justify-center py-12 px-4">
					<MessageSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
					<h3 className="text-lg font-semibold mb-1">No Conversations Found</h3>
					<p className="text-sm text-muted-foreground text-center max-w-sm">
						Start a new conversation or adjust your filters
					</p>
				</div>
			)}
		</div>
	);
}
