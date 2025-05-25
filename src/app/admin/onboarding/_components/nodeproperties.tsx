"use client";

import { useState } from "react";
import { Node } from "./flowbuilder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RiCloseFill } from "react-icons/ri";

interface NodePropertiesProps {
	node: Node;
	onNodeUpdate: (nodeId: string, updates: Partial<Node>) => void;
	onClose: () => void;
}

export function NodeProperties({
	node,
	onNodeUpdate,
	onClose,
}: NodePropertiesProps) {
	const [title, setTitle] = useState(node.data.title);
	const [content, setContent] = useState(node.data.content);
	const [settings, setSettings] = useState(node.data.settings);

	const handleSave = () => {
		onNodeUpdate(node.id, {
			data: {
				...node.data,
				title,
				content,
				settings,
			},
		});
	};

	const updateSetting = (key: string, value: any) => {
		setSettings((prev) => ({ ...prev, [key]: value }));
	};

	const renderTypeSpecificSettings = () => {
		switch (node.type) {
			case "welcome":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="showDismiss">Show Dismiss Button</Label>
							<Switch
								id="showDismiss"
								checked={settings.showDismiss || false}
								onCheckedChange={(checked) =>
									updateSetting("showDismiss", checked)
								}
							/>
						</div>
						<div>
							<Label htmlFor="autoAdvance">Auto Advance (seconds)</Label>
							<Input
								id="autoAdvance"
								type="number"
								placeholder="0 for manual"
								value={settings.autoAdvance || ""}
								onChange={(e) =>
									updateSetting("autoAdvance", parseInt(e.target.value) || 0)
								}
							/>
						</div>
					</div>
				);

			case "tooltip":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="targetSelector">Target Element Selector</Label>
							<Input
								id="targetSelector"
								placeholder="e.g., #button-id, .class-name"
								value={settings.targetSelector || ""}
								onChange={(e) =>
									updateSetting("targetSelector", e.target.value)
								}
							/>
						</div>
						<div>
							<Label htmlFor="position">Tooltip Position</Label>
							<Select
								value={settings.position || "top"}
								onValueChange={(value) => updateSetting("position", value)}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="top">Top</SelectItem>
									<SelectItem value="bottom">Bottom</SelectItem>
									<SelectItem value="left">Left</SelectItem>
									<SelectItem value="right">Right</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				);

			case "modal":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="modalSize">Modal Size</Label>
							<Select
								value={settings.modalSize || "medium"}
								onValueChange={(value) => updateSetting("modalSize", value)}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="small">Small</SelectItem>
									<SelectItem value="medium">Medium</SelectItem>
									<SelectItem value="large">Large</SelectItem>
									<SelectItem value="fullscreen">Fullscreen</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="backdrop">Backdrop Dismissible</Label>
							<Switch
								id="backdrop"
								checked={settings.backdropDismissible || false}
								onCheckedChange={(checked) =>
									updateSetting("backdropDismissible", checked)
								}
							/>
						</div>
					</div>
				);

			case "checklist":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="checklistItems">
								Checklist Items (one per line)
							</Label>
							<Textarea
								id="checklistItems"
								placeholder="Item 1&#10;Item 2&#10;Item 3"
								value={settings.checklistItems || ""}
								onChange={(e) =>
									updateSetting("checklistItems", e.target.value)
								}
								rows={5}
							/>
						</div>
						<div>
							<Label htmlFor="allowSkip">Allow Skip</Label>
							<Switch
								id="allowSkip"
								checked={settings.allowSkip || false}
								onCheckedChange={(checked) =>
									updateSetting("allowSkip", checked)
								}
							/>
						</div>
					</div>
				);

			case "form":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="formFields">Form Fields (JSON)</Label>
							<Textarea
								id="formFields"
								placeholder='[{"name": "email", "type": "email", "required": true}]'
								value={settings.formFields || ""}
								onChange={(e) => updateSetting("formFields", e.target.value)}
								rows={6}
							/>
						</div>
						<div>
							<Label htmlFor="submitText">Submit Button Text</Label>
							<Input
								id="submitText"
								placeholder="Submit"
								value={settings.submitText || ""}
								onChange={(e) => updateSetting("submitText", e.target.value)}
							/>
						</div>
					</div>
				);

			case "redirect":
				return (
					<div className="space-y-4">
						<div>
							<Label htmlFor="redirectUrl">Redirect URL</Label>
							<Input
								id="redirectUrl"
								placeholder="https://example.com/next-page"
								value={settings.redirectUrl || ""}
								onChange={(e) => updateSetting("redirectUrl", e.target.value)}
							/>
						</div>
						<div>
							<Label htmlFor="delay">Delay (seconds)</Label>
							<Input
								id="delay"
								type="number"
								placeholder="0"
								value={settings.delay || ""}
								onChange={(e) =>
									updateSetting("delay", parseInt(e.target.value) || 0)
								}
							/>
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className="w-80 bg-white border-l border-gray-200 p-4 space-y-6 overflow-y-auto">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold">Node Properties</h3>
				<Button variant="ghost" size="sm" onClick={onClose}>
					<RiCloseFill className="h-4 w-4" />
				</Button>
			</div>

			<div className="space-y-4">
				<div>
					<Label htmlFor="nodeTitle">Title</Label>
					<Input
						id="nodeTitle"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						placeholder="Enter node title"
					/>
				</div>

				<div>
					<Label htmlFor="nodeContent">Content</Label>
					<Textarea
						id="nodeContent"
						value={content}
						onChange={(e) => setContent(e.target.value)}
						placeholder="Enter node content"
						rows={4}
					/>
				</div>
			</div>

			<Separator />

			<Card>
				<CardHeader>
					<CardTitle className="text-sm capitalize">
						{node.type} Settings
					</CardTitle>
				</CardHeader>
				<CardContent>{renderTypeSpecificSettings()}</CardContent>
			</Card>

			<div className="flex gap-2">
				<Button onClick={handleSave} className="flex-1">
					Save Changes
				</Button>
				<Button variant="outline" onClick={onClose}>
					Cancel
				</Button>
			</div>
		</div>
	);
}
