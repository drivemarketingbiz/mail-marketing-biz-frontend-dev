"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
	Settings,
	Home,
	User,
	Mail,
	Phone,
	Calendar,
	Search,
	Plus,
	Edit,
	Trash2,
	Download,
	Upload,
	Save,
	Copy,
	Share,
	Eye,
	EyeOff,
	Lock,
	Unlock,
	Check,
	X,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	ChevronDown,
	ArrowLeft,
	ArrowRight,
	ExternalLink,
	Info,
	AlertCircle,
	CheckCircle,
	XCircle,
	HelpCircle,
	Star,
	Heart,
	Bookmark,
	Filter,
	SortAsc,
	SortDesc,
	RefreshCw,
	Zap,
	TrendingUp,
	BarChart3,
} from "lucide-react";

const iconCategories = [
	{
		category: "Navigation & Actions",
		icons: [
			{ name: "Home", icon: Home },
			{ name: "Settings", icon: Settings },
			{ name: "User", icon: User },
			{ name: "Search", icon: Search },
			{ name: "Plus", icon: Plus },
			{ name: "Edit", icon: Edit },
			{ name: "Trash2", icon: Trash2 },
			{ name: "Save", icon: Save },
		],
	},
	{
		category: "Communication",
		icons: [
			{ name: "Mail", icon: Mail },
			{ name: "Phone", icon: Phone },
			{ name: "Calendar", icon: Calendar },
			{ name: "Share", icon: Share },
			{ name: "Copy", icon: Copy },
			{ name: "ExternalLink", icon: ExternalLink },
		],
	},
	{
		category: "Files & Data",
		icons: [
			{ name: "Download", icon: Download },
			{ name: "Upload", icon: Upload },
			{ name: "Eye", icon: Eye },
			{ name: "EyeOff", icon: EyeOff },
			{ name: "Filter", icon: Filter },
			{ name: "SortAsc", icon: SortAsc },
			{ name: "SortDesc", icon: SortDesc },
			{ name: "RefreshCw", icon: RefreshCw },
		],
	},
	{
		category: "Security",
		icons: [
			{ name: "Lock", icon: Lock },
			{ name: "Unlock", icon: Unlock },
		],
	},
	{
		category: "Status & Feedback",
		icons: [
			{ name: "Check", icon: Check },
			{ name: "X", icon: X },
			{ name: "Info", icon: Info },
			{ name: "AlertCircle", icon: AlertCircle },
			{ name: "CheckCircle", icon: CheckCircle },
			{ name: "XCircle", icon: XCircle },
			{ name: "HelpCircle", icon: HelpCircle },
		],
	},
	{
		category: "Navigation Arrows",
		icons: [
			{ name: "ChevronLeft", icon: ChevronLeft },
			{ name: "ChevronRight", icon: ChevronRight },
			{ name: "ChevronUp", icon: ChevronUp },
			{ name: "ChevronDown", icon: ChevronDown },
			{ name: "ArrowLeft", icon: ArrowLeft },
			{ name: "ArrowRight", icon: ArrowRight },
		],
	},
	{
		category: "Social & Engagement",
		icons: [
			{ name: "Star", icon: Star },
			{ name: "Heart", icon: Heart },
			{ name: "Bookmark", icon: Bookmark },
		],
	},
	{
		category: "Business & Analytics",
		icons: [
			{ name: "Zap", icon: Zap },
			{ name: "TrendingUp", icon: TrendingUp },
			{ name: "BarChart3", icon: BarChart3 },
		],
	},
];

export default function IconsShowcase() {
	return (
		<div className="space-y-6">
			{iconCategories.map((category) => (
				<Card key={category.category}>
					<CardHeader>
						<CardTitle className="text-lg">{category.category}</CardTitle>
						<CardDescription>Icons from Lucide React library</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
							{category.icons.map(({ name, icon: Icon }) => (
								<div
									key={name}
									className="flex flex-col items-center p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
								>
									<Icon className="h-6 w-6 mb-2 text-foreground" />
									<Badge variant="outline" className="text-xs">
										{name}
									</Badge>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			))}

			{/* Icon Usage Guidelines */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Icon Usage Guidelines</CardTitle>
					<CardDescription>
						Best practices for using icons in the application
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{/* Icon Sizes */}
						<div>
							<h4 className="font-medium mb-3">Icon Sizes</h4>
							<div className="flex items-center gap-6">
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-4 w-4" />
									<Badge variant="outline">16px (h-4 w-4)</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-5 w-5" />
									<Badge variant="outline">20px (h-5 w-5)</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-6 w-6" />
									<Badge variant="outline">24px (h-6 w-6)</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-8 w-8" />
									<Badge variant="outline">32px (h-8 w-8)</Badge>
								</div>
							</div>
						</div>

						{/* Color Variants */}
						<div>
							<h4 className="font-medium mb-3">Color Variants</h4>
							<div className="flex items-center gap-6">
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-6 w-6 text-foreground" />
									<Badge variant="outline">text-foreground</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-6 w-6 text-muted-foreground" />
									<Badge variant="outline">text-muted-foreground</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-6 w-6 text-primary" />
									<Badge variant="outline">text-primary</Badge>
								</div>
								<div className="flex flex-col items-center gap-2">
									<Settings className="h-6 w-6 text-destructive" />
									<Badge variant="outline">text-destructive</Badge>
								</div>
							</div>
						</div>

						{/* Usage Examples */}
						<div>
							<h4 className="font-medium mb-3">Usage Examples</h4>
							<div className="space-y-3">
								<div className="flex items-center gap-2 text-sm">
									<Home className="h-4 w-4" />
									<span>Icon with text</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<Settings className="h-4 w-4 text-muted-foreground" />
									<span>Icon with muted color</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<CheckCircle className="h-4 w-4 text-green-600" />
									<span>Success icon with custom color</span>
								</div>
								<div className="flex items-center gap-2 text-sm">
									<XCircle className="h-4 w-4 text-destructive" />
									<span>Error icon with destructive color</span>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
