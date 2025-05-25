"use client";

import { useState } from "react";
import {
	RiMessageFill,
	RiInformationFill,
	RiWindow2Fill,
	RiCheckboxMultipleFill,
	RiFileListFill,
	RiArrowRightSFill,
	RiDeleteBin7Fill,
	RiLinkM,
	RiMore2Fill,
} from "react-icons/ri";
import { Node } from "./flowbuilder";
import { Button } from "@/components/ui/button";

interface FlowNodeProps {
	node: Node;
	isSelected: boolean;
	isConnecting: boolean;
	onMouseDown: (event: React.MouseEvent) => void;
	onDelete: () => void;
	onConnect: () => void;
	onNodeClick: () => void;
}

const nodeIcons = {
	welcome: RiMessageFill,
	tooltip: RiInformationFill,
	modal: RiWindow2Fill,
	checklist: RiCheckboxMultipleFill,
	form: RiFileListFill,
	redirect: RiArrowRightSFill,
};

const nodeColors = {
	welcome: "bg-blue-500",
	tooltip: "bg-green-500",
	modal: "bg-purple-500",
	checklist: "bg-orange-500",
	form: "bg-red-500",
	redirect: "bg-indigo-500",
};

export function FlowNode({
	node,
	isSelected,
	isConnecting,
	onMouseDown,
	onDelete,
	onConnect,
	onNodeClick,
}: FlowNodeProps) {
	const [showActions, setShowActions] = useState(false);

	const IconComponent = nodeIcons[node.type];
	const colorClass = nodeColors[node.type];

	const handleConnectClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		onConnect();
	};

	const handleNodeClick = (e: React.MouseEvent) => {
		e.stopPropagation();
		onNodeClick();
	};

	return (
		<div
			className={`absolute cursor-move select-none ${
				isSelected ? "z-10" : "z-0"
			}`}
			style={{
				left: node.position.x,
				top: node.position.y,
				transform: isSelected ? "scale(1.05)" : "scale(1)",
				transition: "transform 0.2s ease",
			}}
			onMouseDown={onMouseDown}
			onClick={handleNodeClick}
			onMouseEnter={() => setShowActions(true)}
			onMouseLeave={() => setShowActions(false)}
		>
			<div
				className={`
          relative bg-white rounded-lg border-2 shadow-lg min-w-[200px] p-4
          ${isSelected ? "border-blue-500 shadow-blue-200" : "border-gray-200"}
          ${isConnecting ? "border-yellow-400 bg-yellow-50" : ""}
          hover:shadow-xl transition-all duration-200
        `}
			>
				<div className="flex items-center gap-3 mb-2">
					<div className={`p-2 rounded-lg ${colorClass}`}>
						<IconComponent className="h-4 w-4 text-white" />
					</div>
					<div className="flex-1">
						<div className="font-medium text-gray-900 text-sm">
							{node.data.title}
						</div>
						<div className="text-xs text-gray-500 capitalize">{node.type}</div>
					</div>
				</div>

				<div className="text-sm text-gray-600 mb-3 line-clamp-2">
					{node.data.content}
				</div>

				{(showActions || isSelected) && (
					<div className="flex items-center gap-1">
						<Button
							size="sm"
							variant="ghost"
							onClick={handleConnectClick}
							className={`h-7 px-2 ${
								isConnecting ? "bg-yellow-100 text-yellow-700" : ""
							}`}
						>
							<RiLinkM className="h-3 w-3" />
						</Button>
						<Button
							size="sm"
							variant="ghost"
							onClick={onDelete}
							className="h-7 px-2 text-red-600 hover:bg-red-50"
						>
							<RiDeleteBin7Fill className="h-3 w-3" />
						</Button>
						<Button size="sm" variant="ghost" className="h-7 px-2">
							<RiMore2Fill className="h-3 w-3" />
						</Button>
					</div>
				)}

				<div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>

				<div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-gray-300 rounded-full border-2 border-white shadow-sm"></div>
			</div>

			{isConnecting && (
				<div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-yellow-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
					Click another node to connect
				</div>
			)}
		</div>
	);
}
