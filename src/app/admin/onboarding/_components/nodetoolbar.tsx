"use client";

import {
	RiMessageFill,
	RiInformationFill,
	RiWindow2Fill,
	RiCheckboxMultipleFill,
	RiFileListFill,
	RiArrowRightSFill,
} from "react-icons/ri";

interface NodeToolbarProps {
	onNodeDragStart: (nodeType: string) => void;
}

const nodeTypes = [
	{
		type: "welcome",
		icon: RiMessageFill,
		label: "Welcome",
		description: "Show welcome message",
	},
	{
		type: "tooltip",
		icon: RiInformationFill,
		label: "Tooltip",
		description: "Interactive tooltip guide",
	},
	{
		type: "modal",
		icon: RiWindow2Fill,
		label: "Modal",
		description: "Modal dialog popup",
	},
	{
		type: "checklist",
		icon: RiCheckboxMultipleFill,
		label: "Checklist",
		description: "Task completion list",
	},
	{
		type: "form",
		icon: RiFileListFill,
		label: "Form",
		description: "Data collection form",
	},
	{
		type: "redirect",
		icon: RiArrowRightSFill,
		label: "Redirect",
		description: "Navigate to page",
	},
];

export function NodeToolbar({ onNodeDragStart }: NodeToolbarProps) {
	const handleDragStart = (event: React.DragEvent, nodeType: string) => {
		event.dataTransfer.setData("application/node-type", nodeType);
		onNodeDragStart(nodeType);
	};

	return (
		<div className="w-64 bg-white border-r border-gray-200 p-4 space-y-2">
			<div className="mb-4">
				<h3 className="text-sm font-semibold text-gray-700 mb-2">Node Types</h3>
				<p className="text-xs text-gray-500">Drag to add to canvas</p>
			</div>

			{nodeTypes.map((nodeType) => (
				<div
					key={nodeType.type}
					draggable
					onDragStart={(e) => handleDragStart(e, nodeType.type)}
					className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-grab hover:bg-gray-100 transition-colors active:cursor-grabbing"
				>
					<div className="flex-shrink-0">
						<nodeType.icon className="h-5 w-5 text-blue-600" />
					</div>
					<div className="flex-1 min-w-0">
						<div className="text-sm font-medium text-gray-900">
							{nodeType.label}
						</div>
						<div className="text-xs text-gray-500 truncate">
							{nodeType.description}
						</div>
					</div>
				</div>
			))}
		</div>
	);
}
