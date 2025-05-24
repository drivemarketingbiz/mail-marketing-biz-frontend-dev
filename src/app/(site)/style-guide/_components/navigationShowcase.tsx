"use client";

import { useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
	Home,
	Settings,
	User,
	Mail,
	Calendar,
	ChevronDown,
	ChevronRight,
	Menu,
	X,
} from "lucide-react";

export default function NavigationShowcase() {
	const [isCollapsibleOpen, setIsCollapsibleOpen] = useState(false);
	const [activeTab, setActiveTab] = useState("overview");

	return (
		<div className="space-y-6">
			{/* Breadcrumb Navigation */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Breadcrumb Navigation</CardTitle>
					<CardDescription>Hierarchical navigation patterns</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* Standard Breadcrumb */}
						<div>
							<h4 className="font-medium mb-2">Standard Breadcrumb</h4>
							<nav className="flex" aria-label="Breadcrumb">
								<ol className="flex items-center space-x-1">
									<li>
										<a
											href="#"
											className="text-muted-foreground hover:text-foreground text-sm"
										>
											Dashboard
										</a>
									</li>
									<li>
										<ChevronRight className="h-4 w-4 text-muted-foreground" />
									</li>
									<li>
										<a
											href="#"
											className="text-muted-foreground hover:text-foreground text-sm"
										>
											Settings
										</a>
									</li>
									<li>
										<ChevronRight className="h-4 w-4 text-muted-foreground" />
									</li>
									<li>
										<span className="text-foreground text-sm font-medium">
											Style Guide
										</span>
									</li>
								</ol>
							</nav>
						</div>

						{/* Compact Breadcrumb */}
						<div>
							<h4 className="font-medium mb-2">Compact Breadcrumb</h4>
							<nav className="flex text-sm" aria-label="Breadcrumb">
								<span className="text-muted-foreground">Dashboard</span>
								<span className="mx-2 text-muted-foreground">/</span>
								<span className="text-muted-foreground">Settings</span>
								<span className="mx-2 text-muted-foreground">/</span>
								<span className="text-foreground font-medium">Style Guide</span>
							</nav>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Tab Navigation */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Tab Navigation</CardTitle>
					<CardDescription>
						Horizontal navigation tabs for content organization
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Tabs value={activeTab} onValueChange={setActiveTab}>
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="overview">Overview</TabsTrigger>
							<TabsTrigger value="analytics">Analytics</TabsTrigger>
							<TabsTrigger value="settings">Settings</TabsTrigger>
							<TabsTrigger value="help">Help</TabsTrigger>
						</TabsList>
						<TabsContent value="overview" className="mt-4">
							<div className="p-4 border rounded-md bg-muted/20">
								<p className="text-sm">Overview content goes here.</p>
							</div>
						</TabsContent>
						<TabsContent value="analytics" className="mt-4">
							<div className="p-4 border rounded-md bg-muted/20">
								<p className="text-sm">Analytics content goes here.</p>
							</div>
						</TabsContent>
						<TabsContent value="settings" className="mt-4">
							<div className="p-4 border rounded-md bg-muted/20">
								<p className="text-sm">Settings content goes here.</p>
							</div>
						</TabsContent>
						<TabsContent value="help" className="mt-4">
							<div className="p-4 border rounded-md bg-muted/20">
								<p className="text-sm">Help content goes here.</p>
							</div>
						</TabsContent>
					</Tabs>
				</CardContent>
			</Card>

			{/* Sidebar Navigation Pattern */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Sidebar Navigation</CardTitle>
					<CardDescription>
						Vertical navigation with nested items
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex gap-6">
						{/* Sidebar */}
						<div className="w-64 border rounded-lg p-4 bg-muted/20">
							<nav className="space-y-2">
								<div>
									<a
										href="#"
										className="flex items-center gap-3 px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground"
									>
										<Home className="h-4 w-4" />
										Dashboard
									</a>
								</div>

								<Collapsible
									open={isCollapsibleOpen}
									onOpenChange={setIsCollapsibleOpen}
								>
									<CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors">
										<div className="flex items-center gap-3">
											<Settings className="h-4 w-4" />
											Settings
										</div>
										<ChevronDown
											className={`h-4 w-4 transition-transform ${
												isCollapsibleOpen ? "rotate-180" : ""
											}`}
										/>
									</CollapsibleTrigger>
									<CollapsibleContent className="ml-7 mt-1 space-y-1">
										<a
											href="#"
											className="block px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-sm hover:bg-muted/50"
										>
											General
										</a>
										<a
											href="#"
											className="block px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-sm hover:bg-muted/50"
										>
											Security
										</a>
										<a
											href="#"
											className="block px-3 py-1.5 text-sm text-foreground font-medium rounded-sm bg-muted"
										>
											Style Guide
										</a>
									</CollapsibleContent>
								</Collapsible>

								<div>
									<a
										href="#"
										className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
									>
										<User className="h-4 w-4" />
										Profile
									</a>
								</div>

								<div>
									<a
										href="#"
										className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
									>
										<Mail className="h-4 w-4" />
										Messages
									</a>
								</div>
							</nav>
						</div>

						{/* Content Area */}
						<div className="flex-1 border rounded-lg p-6 bg-card">
							<h3 className="font-semibold mb-2">Main Content Area</h3>
							<p className="text-muted-foreground text-sm">
								This represents the main content area next to the sidebar
								navigation.
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Accordion Navigation */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Accordion Navigation</CardTitle>
					<CardDescription>Expandable content sections</CardDescription>
				</CardHeader>
				<CardContent>
					<Accordion type="single" collapsible className="w-full">
						<AccordionItem value="item-1">
							<AccordionTrigger>Getting Started</AccordionTrigger>
							<AccordionContent>
								<div className="space-y-2">
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Quick Start Guide
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Installation
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Configuration
									</a>
								</div>
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value="item-2">
							<AccordionTrigger>Components</AccordionTrigger>
							<AccordionContent>
								<div className="space-y-2">
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Button
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Input
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Card
									</a>
								</div>
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value="item-3">
							<AccordionTrigger>Advanced</AccordionTrigger>
							<AccordionContent>
								<div className="space-y-2">
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Theming
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										Customization
									</a>
									<a
										href="#"
										className="block text-sm text-muted-foreground hover:text-foreground"
									>
										API Reference
									</a>
								</div>
							</AccordionContent>
						</AccordionItem>
					</Accordion>
				</CardContent>
			</Card>

			{/* Pagination */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Pagination</CardTitle>
					<CardDescription>Navigation for paginated content</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{/* Standard Pagination */}
						<div>
							<h4 className="font-medium mb-2">Standard Pagination</h4>
							<div className="flex items-center justify-between">
								<p className="text-sm text-muted-foreground">
									Showing 1 to 10 of 100 results
								</p>
								<div className="flex items-center gap-2">
									<Button variant="outline" size="sm" disabled>
										Previous
									</Button>
									<Button
										variant="outline"
										size="sm"
										className="bg-primary text-primary-foreground"
									>
										1
									</Button>
									<Button variant="outline" size="sm">
										2
									</Button>
									<Button variant="outline" size="sm">
										3
									</Button>
									<span className="px-2 text-muted-foreground">...</span>
									<Button variant="outline" size="sm">
										10
									</Button>
									<Button variant="outline" size="sm">
										Next
									</Button>
								</div>
							</div>
						</div>

						{/* Simple Pagination */}
						<div>
							<h4 className="font-medium mb-2">Simple Pagination</h4>
							<div className="flex items-center justify-center gap-2">
								<Button variant="outline" size="sm">
									← Previous
								</Button>
								<Badge variant="outline">Page 2 of 10</Badge>
								<Button variant="outline" size="sm">
									Next →
								</Button>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Mobile Navigation Pattern */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Mobile Navigation</CardTitle>
					<CardDescription>
						Responsive navigation patterns for mobile devices
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="border rounded-lg p-4 max-w-sm mx-auto bg-muted/20">
						{/* Mobile Header */}
						<div className="flex items-center justify-between mb-4 pb-4 border-b">
							<h3 className="font-semibold">App Name</h3>
							<Button variant="ghost" size="sm">
								<Menu className="h-4 w-4" />
							</Button>
						</div>

						{/* Mobile Menu Items */}
						<nav className="space-y-2">
							<a
								href="#"
								className="flex items-center gap-3 px-3 py-2 text-sm rounded-md bg-primary text-primary-foreground"
							>
								<Home className="h-4 w-4" />
								Home
							</a>
							<a
								href="#"
								className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
							>
								<Calendar className="h-4 w-4" />
								Calendar
							</a>
							<a
								href="#"
								className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
							>
								<Mail className="h-4 w-4" />
								Messages
							</a>
							<a
								href="#"
								className="flex items-center gap-3 px-3 py-2 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
							>
								<Settings className="h-4 w-4" />
								Settings
							</a>
						</nav>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
