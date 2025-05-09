"use client";

import { useState } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Facebook, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { FacebookSidebar } from "../_components/facebookSidebar";

interface FacebookPage {
	accessToken: string;
	accountId: string;
	category: string;
	createdAt: string;
	id: string;
	isActive: boolean;
	pageId: string;
	pageName: string;
	profilePictureUrl: string;
	updatedAt: string;
}

export default function FacebookConversationsPage() {
	// Fetch Facebook pages
	const {
		data: pagesData,
		isFetching: isFetchingPages,
		error: pagesError,
	} = useApiQuery<Response<FacebookPage[]>>(
		["facebookPages"],
		"/social-media/facebook/pages"
	);

	// Fetch Facebook conversations
	const {
		data: conversationsData,
		isFetching: isFetchingConversations,
		error: conversationsError,
		refetch: refetchConversations,
	} = useApiQuery<Response<any>>(
		["facebookConversations"],
		"/social-media/facebook/conversations"
	);

	const pages = pagesData?.data || [];
	const conversations = conversationsData?.data?.conversations || [];

	// Connect Facebook function
	const connectFacebook = () => {
		const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
		const redirectUri = `${window.location.origin}/integrations/facebook/callback`;
		const scope = "pages_messaging,pages_show_list,pages_read_engagement,email";

		window.location.href = `https://www.facebook.com/v17.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`;
	};

	if (isFetchingPages || isFetchingConversations) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Facebook Conversations" />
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

	if (pagesError || conversationsError) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Facebook Conversations" />
					<WebSocketStatus />
				</div>
				<div className="flex h-[calc(100vh-12rem)] items-center justify-center w-full">
					<Alert variant="destructive" className="max-w-md">
						<AlertCircle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>
							{pagesError?.message ||
								conversationsError?.message ||
								"Failed to load Facebook data"}
						</AlertDescription>
					</Alert>
				</div>
			</div>
		);
	}

	// No Facebook account connected
	if (pages.length === 0) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Facebook Conversations" />
					<WebSocketStatus />
				</div>
				<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
					<div className="col-span-3">
						<FacebookSidebar
							conversations={[]}
							pages={[]}
							onRefreshConversations={() => {}}
						/>
					</div>
					<div className="col-span-9 flex items-center justify-center">
						<div className="max-w-md text-center space-y-4">
							<Facebook size={48} className="text-blue-600 mx-auto" />
							<h2 className="text-2xl font-semibold tracking-tight">
								Connect to Facebook
							</h2>
							<p className="text-muted-foreground">
								Connect your Facebook Page to see and respond to your Facebook
								conversations directly from here.
							</p>
							<Button onClick={connectFacebook} className="mt-2">
								<Facebook className="mr-2 h-4 w-4" />
								Connect Facebook
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader backButton title="Facebook Conversations" />
				<WebSocketStatus />
			</div>

			<div className="grid h-[calc(100vh-12rem)] grid-cols-12 gap-4 w-full">
				<div className="col-span-3 overflow-y-auto">
					<FacebookSidebar
						conversations={conversations}
						pages={pages}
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
								Select a Facebook conversation from the list to view and respond
								to messages.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
