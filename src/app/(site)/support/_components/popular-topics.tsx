import {
	BookOpen,
	CreditCard,
	Key,
	Mail,
	Settings,
	Users,
	ArrowRight,
	Database,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const topics = [
	{
		icon: BookOpen,
		title: "Getting Started",
		description: "Learn the basics and set up your account",
		articles: 8,
		href: "/support/getting-started",
	},
	{
		icon: Key,
		title: "API & Authentication",
		description: "API keys, authentication, and integration guides",
		articles: 12,
		href: "/support/api",
	},
	{
		icon: Mail,
		title: "Email Verification",
		description: "Email validation, verification, and deliverability",
		articles: 15,
		href: "/support/email-verification",
	},
	{
		icon: Database,
		title: "Data Scraping",
		description: "Web scraping, data extraction, and export formats",
		articles: 10,
		href: "/support/scraping",
	},
	{
		icon: CreditCard,
		title: "Billing & Plans",
		description: "Payment, subscriptions, and plan changes",
		articles: 6,
		href: "/support/billing",
	},
	{
		icon: Settings,
		title: "Account Settings",
		description: "Profile management, security, and preferences",
		articles: 9,
		href: "/support/account",
	},
	{
		icon: Users,
		title: "Team Management",
		description: "User roles, permissions, and collaboration",
		articles: 7,
		href: "/support/teams",
	},
];

export default function PopularTopics() {
	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<BookOpen className="h-5 w-5 text-primary" />
					Popular Help Topics
				</CardTitle>
			</CardHeader>
			<CardContent className="p-6 pt-0">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					{topics.map((topic) => {
						const IconComponent = topic.icon;
						return (
							<div
								key={topic.title}
								className="group p-4 rounded-lg border border-gray-200 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 cursor-pointer"
							>
								<div className="flex items-start gap-3">
									<div className="flex-shrink-0 p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
										<IconComponent className="h-5 w-5 text-primary" />
									</div>
									<div className="flex-1 min-w-0">
										<div className="flex items-start justify-between">
											<div className="space-y-1">
												<h3 className="font-medium text-sm group-hover:text-primary transition-colors">
													{topic.title}
												</h3>
												<p className="text-xs text-muted-foreground">
													{topic.description}
												</p>
												<p className="text-xs text-muted-foreground">
													{topic.articles} articles
												</p>
											</div>
											<ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
										</div>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</CardContent>
		</Card>
	);
}
