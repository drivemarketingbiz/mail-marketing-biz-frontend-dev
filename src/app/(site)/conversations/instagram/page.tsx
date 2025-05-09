"use client";

import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Instagram, MessageSquare } from "lucide-react";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { InstagramSidebar } from "../_components/instagramSidebar";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface InstagramAccount {
	id: string;
	accountId: string;
	accountName: string;
	platform: string;
	isActive: boolean;
	profilePictureUrl: string;
	createdAt: string;
	updatedAt: string;
}

export default function InstagramConversationsPage() {
	const router = useRouter();

	// Fetch Instagram account
	const {
		data: accountData,
		isFetching: isFetchingAccount,
		error: accountError,
	} = useApiQuery<Response<InstagramAccount>>(
		["instagramAccount"],
		"/social-media/accounts/instagram"
	);

	// Fetch Instagram conversations
	const {
		data: conversationsData,
		isFetching: isFetchingConversations,
		error: conversationsError,
		refetch: refetchConversations,
	} = useApiQuery<Response<{ data: any[] }>>(
		["instagramConversations"],
		"/social-media/instagram/conversations"
	);

	const account = accountData?.data;
	const conversations = conversationsData?.data?.data || [];

	if (isFetchingAccount || isFetchingConversations) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Instagram Conversations" />
					<WebSocketStatus />
				</div>
				<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
					<div className="col-span-3">
						<Skeleton className="h-full w-full" />
					</div>
					<div className="col-span-9">
						<Skeleton className="h-full w-full" />
					</div>
				</div>
			</div>
		);
	}

	// No Instagram account connected
	if (!account) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Instagram Conversations" />
					<WebSocketStatus />
				</div>
				<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
					<div className="col-span-3">
						<InstagramSidebar
							conversations={[]}
							account={null}
							onRefreshConversations={() => {}}
						/>
					</div>
					<div className="col-span-9 flex items-center justify-center">
						<div className="max-w-md text-center space-y-4">
							<Instagram size={48} className="text-pink-600 mx-auto" />
							<h2 className="text-2xl font-semibold tracking-tight">
								Connect to Instagram
							</h2>
							<p className="text-muted-foreground">
								Connect your Instagram Professional account to see and respond
								to your Instagram conversations directly from here.
							</p>
							<Button
								variant="outline"
								onClick={() => router.push("/settings?tab=integrations")}
								className="mx-auto"
							>
								Connect Instagram
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (accountError || conversationsError) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Instagram Conversations" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{accountError?.message ||
								conversationsError?.message ||
								"Failed to load Instagram data"}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader backButton title="Instagram Conversations" />
				<WebSocketStatus />
			</div>

			<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3 overflow-y-auto">
					<InstagramSidebar
						conversations={conversations}
						account={account}
						onRefreshConversations={() => refetchConversations()}
					/>
				</div>

				<div className="col-span-9 overflow-y-auto">
					<div className="flex flex-col items-center justify-center h-full">
						<div className="max-w-md text-center space-y-4">
							<MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
							<h2 className="text-2xl font-semibold tracking-tight">
								No Conversation Selected
							</h2>
							<p className="text-muted-foreground">
								Select an Instagram conversation from the list to view and
								respond to messages.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
