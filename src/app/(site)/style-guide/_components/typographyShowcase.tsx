"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const typographyExamples = [
	{
		category: "Headings",
		items: [
			{
				name: "H1",
				element: <h1 className="text-4xl font-bold">Heading 1</h1>,
				class: "text-4xl font-bold",
			},
			{
				name: "H2",
				element: <h2 className="text-3xl font-bold">Heading 2</h2>,
				class: "text-3xl font-bold",
			},
			{
				name: "H3",
				element: <h3 className="text-2xl font-semibold">Heading 3</h3>,
				class: "text-2xl font-semibold",
			},
			{
				name: "H4",
				element: <h4 className="text-xl font-semibold">Heading 4</h4>,
				class: "text-xl font-semibold",
			},
			{
				name: "H5",
				element: <h5 className="text-lg font-medium">Heading 5</h5>,
				class: "text-lg font-medium",
			},
			{
				name: "H6",
				element: <h6 className="text-base font-medium">Heading 6</h6>,
				class: "text-base font-medium",
			},
		],
	},
	{
		category: "Body Text",
		items: [
			{
				name: "Large",
				element: (
					<p className="text-lg">Large body text for important content</p>
				),
				class: "text-lg",
			},
			{
				name: "Base",
				element: (
					<p className="text-base">Default body text for regular content</p>
				),
				class: "text-base",
			},
			{
				name: "Small",
				element: (
					<p className="text-sm">
						Small text for captions and secondary information
					</p>
				),
				class: "text-sm",
			},
			{
				name: "Extra Small",
				element: <p className="text-xs">Extra small text for fine print</p>,
				class: "text-xs",
			},
		],
	},
	{
		category: "Font Weights",
		items: [
			{
				name: "Light",
				element: <p className="text-base font-light">Light weight text</p>,
				class: "font-light",
			},
			{
				name: "Normal",
				element: <p className="text-base font-normal">Normal weight text</p>,
				class: "font-normal",
			},
			{
				name: "Medium",
				element: <p className="text-base font-medium">Medium weight text</p>,
				class: "font-medium",
			},
			{
				name: "Semibold",
				element: (
					<p className="text-base font-semibold">Semibold weight text</p>
				),
				class: "font-semibold",
			},
			{
				name: "Bold",
				element: <p className="text-base font-bold">Bold weight text</p>,
				class: "font-bold",
			},
		],
	},
	{
		category: "Text Colors",
		items: [
			{
				name: "Default",
				element: <p className="text-foreground">Default text color</p>,
				class: "text-foreground",
			},
			{
				name: "Muted",
				element: <p className="text-muted-foreground">Muted text color</p>,
				class: "text-muted-foreground",
			},
			{
				name: "Primary",
				element: <p className="text-primary">Primary text color</p>,
				class: "text-primary",
			},
			{
				name: "Destructive",
				element: <p className="text-destructive">Destructive text color</p>,
				class: "text-destructive",
			},
		],
	},
];

export default function TypographyShowcase() {
	return (
		<div className="space-y-6">
			{typographyExamples.map((category) => (
				<Card key={category.category}>
					<CardHeader>
						<CardTitle className="text-lg">{category.category}</CardTitle>
						<CardDescription>
							Typography styles and text formatting
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-6">
							{category.items.map((item, index) => (
								<div
									key={index}
									className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border last:border-b-0 last:pb-0"
								>
									<div className="flex-1">{item.element}</div>
									<div className="flex flex-col md:items-end gap-2">
										<Badge variant="outline">{item.name}</Badge>
										<code className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
											{item.class}
										</code>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			))}

			{/* Special Typography Examples */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Special Typography</CardTitle>
					<CardDescription>
						Code, links, and special formatting examples
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					<div className="space-y-4">
						<div>
							<h4 className="text-sm font-medium mb-2">Inline Code</h4>
							<p>
								This is a paragraph with{" "}
								<code className="bg-muted px-1 py-0.5 rounded text-sm font-mono">
									inline code
								</code>{" "}
								styling.
							</p>
						</div>

						<div>
							<h4 className="text-sm font-medium mb-2">Links</h4>
							<p>
								This is a paragraph with a{" "}
								<a
									href="#"
									className="text-primary underline hover:no-underline"
								>
									standard link
								</a>{" "}
								style.
							</p>
						</div>

						<div>
							<h4 className="text-sm font-medium mb-2">Code Block</h4>
							<pre className="bg-muted p-4 rounded-lg overflow-x-auto">
								<code className="text-sm font-mono">
									{`const example = {
  color: "primary",
  fontSize: "text-base",
  fontWeight: "font-medium"
};`}
								</code>
							</pre>
						</div>

						<div>
							<h4 className="text-sm font-medium mb-2">Lists</h4>
							<ul className="list-disc list-inside space-y-1 text-sm">
								<li>First list item</li>
								<li>Second list item</li>
								<li>Third list item</li>
							</ul>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
