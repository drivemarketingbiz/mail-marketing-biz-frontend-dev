"use client";

import {
	MessageCircle,
	Bug,
	FileText,
	ArrowRight,
	Headphones,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import BugReportModal from "./bug-report-modal";
import SupportCaseModal from "./support-case-modal";

const supportActions = [
	{
		icon: FileText,
		title: "Support Ticket",
		description: "Create a detailed support request",
		availability: "2 hour response",
		action: "Create Ticket",
		type: "support-case",
		primary: true,
	},
	{
		icon: Bug,
		title: "Report Bug",
		description: "Report technical issues or bugs",
		availability: "4 hour response",
		action: "Report Issue",
		type: "bug-report",
		primary: false,
	},
	{
		icon: MessageCircle,
		title: "Live Chat",
		description: "Chat with our support team for instant help",
		availability: "Coming soon",
		action: "Coming Soon",
		type: "live-chat",
		primary: false,
		disabled: true,
	},
];

export default function ContactOptions() {
	const [isBugReportOpen, setIsBugReportOpen] = useState(false);
	const [isSupportCaseOpen, setIsSupportCaseOpen] = useState(false);

	const handleActionClick = (actionType: string) => {
		switch (actionType) {
			case "bug-report":
				setIsBugReportOpen(true);
				break;
			case "support-case":
				setIsSupportCaseOpen(true);
				break;
			case "live-chat":
				// TODO: Implement chat functionality
				console.log("Opening live chat...");
				break;
			default:
				break;
		}
	};

	return (
		<>
			<Card className="shadow-sm">
				<CardHeader className="pb-4">
					<CardTitle className="flex items-center gap-2 text-lg">
						<Headphones className="h-5 w-5 text-primary" />
						Get Support
					</CardTitle>
					<p className="text-sm text-muted-foreground mt-1">
						Choose how you'd like to get help
					</p>
				</CardHeader>
				<CardContent className="space-y-3">
					{supportActions.map((action) => {
						const IconComponent = action.icon;
						return (
							<div
								key={action.title}
								className={`group relative overflow-hidden rounded-lg border transition-all duration-200 ${
									action.disabled
										? "border-border bg-muted/30 opacity-75"
										: action.primary
										? "border-primary/20 bg-primary/5 hover:border-primary/30 hover:shadow-sm"
										: "border-border hover:bg-accent/50 hover:border-primary/30 hover:shadow-sm"
								}`}
							>
								<div className="p-4">
									<div className="flex items-center justify-between">
										<div className="flex items-start gap-3 flex-1">
											<div
												className={`flex-shrink-0 rounded-md p-2 ${
													action.disabled
														? "bg-muted"
														: action.primary
														? "bg-primary/10"
														: "bg-muted"
												}`}
											>
												<IconComponent
													className={`h-4 w-4 ${
														action.disabled
															? "text-muted-foreground/60"
															: action.primary
															? "text-primary"
															: "text-muted-foreground"
													}`}
												/>
											</div>
											<div className="flex-1 min-w-0">
												<div className="flex items-center gap-2">
													<h3
														className={`font-medium text-sm ${
															action.disabled
																? "text-muted-foreground"
																: "text-foreground"
														}`}
													>
														{action.title}
													</h3>

													{action.disabled && (
														<Badge
															variant="outline"
															className="text-xs px-2 py-0.5 text-muted-foreground border-muted-foreground/30"
														>
															Coming Soon
														</Badge>
													)}
												</div>
												<p className="text-xs text-muted-foreground mt-0.5">
													{action.description}
												</p>
												<p
													className={`text-xs mt-1 ${
														action.disabled
															? "text-muted-foreground/60"
															: "text-muted-foreground/80"
													}`}
												>
													{action.availability}
												</p>
											</div>
										</div>
										<Button
											size="sm"
											variant={action.primary ? "default" : "outline"}
											className={`ml-3 transition-transform duration-200 ${
												action.disabled
													? "opacity-50 cursor-not-allowed"
													: "group-hover:translate-x-0.5"
											}`}
											onClick={() =>
												!action.disabled && handleActionClick(action.type)
											}
											disabled={action.disabled}
										>
											{action.action}
											{!action.disabled && (
												<ArrowRight className="h-3 w-3 ml-1" />
											)}
										</Button>
									</div>
								</div>
							</div>
						);
					})}

					<div className="mt-6 pt-4 border-t border-border">
						<div className="text-center">
							<p className="text-xs text-muted-foreground">
								Need help? Create a support ticket for fastest response time
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			<BugReportModal
				open={isBugReportOpen}
				onOpenChange={setIsBugReportOpen}
			/>

			<SupportCaseModal
				open={isSupportCaseOpen}
				onOpenChange={setIsSupportCaseOpen}
			/>
		</>
	);
}
