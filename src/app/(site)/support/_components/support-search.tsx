"use client";

import { useState } from "react";
import { Search, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const suggestedSearches = [
	"API setup",
	"Email verification",
	"Billing issues",
	"Account settings",
	"Rate limits",
	"Authentication",
];

export default function SupportSearch() {
	const [searchQuery, setSearchQuery] = useState("");

	const handleSearch = (query: string) => {
		setSearchQuery(query);
		// TODO: Implement search functionality
		console.log("Searching for:", query);
	};

	return (
		<Card>
			<CardContent className="p-6">
				<div className="space-y-4">
					<div className="flex items-center gap-2 mb-4">
						<Search className="h-5 w-5 text-primary" />
						<h2 className="text-xl font-semibold">How can we help you?</h2>
					</div>

					<div className="relative">
						<Input
							type="text"
							placeholder="Search for help articles, guides, or common issues..."
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									handleSearch(searchQuery);
								}
							}}
							className="pl-10 h-12 text-base"
						/>
						<Search className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
						<Button
							onClick={() => handleSearch(searchQuery)}
							size="sm"
							className="absolute right-2 top-2"
						>
							<Zap className="h-4 w-4 mr-1" />
							Search
						</Button>
					</div>

					<div className="space-y-2">
						<p className="text-sm text-muted-foreground font-medium">
							Popular searches:
						</p>
						<div className="flex flex-wrap gap-2">
							{suggestedSearches.map((search) => (
								<Badge
									key={search}
									variant="secondary"
									className="cursor-pointer hover:bg-primary/10 transition-colors"
									onClick={() => handleSearch(search)}
								>
									{search}
								</Badge>
							))}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
