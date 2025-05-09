"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ConversationProvider } from "./providers/conversationProvider";
import ConversationsContent from "./_components/conversationsContent";
import PageHeader from "@/components/pageheader";
import { WebSocketStatus } from "@/components/websocket-status";
import { Button } from "@/components/ui/button";
import { Facebook, Instagram, Mail, MessageSquare } from "lucide-react";

export default function ConversationsPage() {
	const router = useRouter();
	const [activeFilter, setActiveFilter] = useState<
		"sms" | "facebook" | "email"
	>("sms");

	const handleFilterChange = (
		filter: "sms" | "facebook" | "instagram" | "email"
	) => {
		if (filter === "facebook") {
			// Redirect to the Facebook conversations page
			router.push("/conversations/facebook");
		} else if (filter === "instagram") {
			router.push("/conversations/instagram");
		} else if (filter === "email") {
			router.push("/conversations/emails");
		} else {
			setActiveFilter(filter);
		}
	};

	return (
		<ConversationProvider>
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6">
				<div className="w-full flex items-center justify-between">
					<PageHeader backButton title="Conversations" />
					<WebSocketStatus />
				</div>

				<div className="w-full flex flex-col gap-4">
					<div className="flex gap-2">
						<Button
							variant={activeFilter === "sms" ? "default" : "outline"}
							size="sm"
							onClick={() => handleFilterChange("sms")}
							className="flex items-center"
							icon={<MessageSquare className="h-4 w-4" />}
						>
							SMS
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => handleFilterChange("facebook")}
							className="flex items-center"
							icon={<Facebook className="h-4 w-4" />}
						>
							Facebook
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => handleFilterChange("instagram")}
							className="flex items-center"
							icon={<Instagram className="h-4 w-4" />}
						>
							Instagram
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => handleFilterChange("email")}
							className="flex items-center"
							icon={<Mail className="h-4 w-4" />}
						>
							Email
						</Button>
					</div>

					<ConversationsContent />
				</div>
			</div>
		</ConversationProvider>
	);
}
