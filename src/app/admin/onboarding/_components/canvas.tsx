"use client";

import { useRef, useState } from "react";
import { FlowNode } from "./flownode";
import { Node, Edge } from "./flowbuilder";

interface CanvasProps {
	nodes: Node[];
	edges: Edge[];
	selectedNode: Node | null;
	connectingFromNode: string | null;
	onNodeSelect: (node: Node) => void;
	onNodeMove: (nodeId: string, updates: Partial<Node>) => void;
	onNodeDelete: (nodeId: string) => void;
	onNodesConnect: (nodeId: string) => void;
	onNodeClick: (nodeId: string) => void;
	onDrop: (event: React.DragEvent) => void;
	onDragOver: (event: React.DragEvent) => void;
}

export function Canvas({
	nodes,
	edges,
	selectedNode,
	connectingFromNode,
	onNodeSelect,
	onNodeMove,
	onNodeDelete,
	onNodesConnect,
	onNodeClick,
	onDrop,
	onDragOver,
}: CanvasProps) {
	const canvasRef = useRef<HTMLDivElement>(null);
	const [dragNode, setDragNode] = useState<{
		id: string;
		offset: { x: number; y: number };
	} | null>(null);

	const handleNodeMouseDown = (event: React.MouseEvent, node: Node) => {
		if (event.button !== 0) return;

		const rect = canvasRef.current?.getBoundingClientRect();
		if (!rect) return;

		const offset = {
			x: event.clientX - rect.left - node.position.x,
			y: event.clientY - rect.top - node.position.y,
		};

		setDragNode({ id: node.id, offset });
		onNodeSelect(node);
	};

	const handleMouseMove = (event: React.MouseEvent) => {
		if (!dragNode || !canvasRef.current) return;

		const rect = canvasRef.current.getBoundingClientRect();
		const position = {
			x: event.clientX - rect.left - dragNode.offset.x,
			y: event.clientY - rect.top - dragNode.offset.y,
		};

		onNodeMove(dragNode.id, { position });
	};

	const handleMouseUp = () => {
		setDragNode(null);
	};

	const renderEdges = () => {
		return edges.map((edge) => {
			const sourceNode = nodes.find((n) => n.id === edge.source);
			const targetNode = nodes.find((n) => n.id === edge.target);

			if (!sourceNode || !targetNode) return null;

			const sourceX = sourceNode.position.x + 100;
			const sourceY = sourceNode.position.y + 40;
			const targetX = targetNode.position.x;
			const targetY = targetNode.position.y + 40;

			const path = `M ${sourceX} ${sourceY} Q ${sourceX + 50} ${sourceY} ${
				sourceX + 50
			} ${(sourceY + targetY) / 2} Q ${
				sourceX + 50
			} ${targetY} ${targetX} ${targetY}`;

			return (
				<path
					key={edge.id}
					d={path}
					stroke="#6366f1"
					strokeWidth="2"
					fill="none"
					markerEnd="url(#arrowhead)"
				/>
			);
		});
	};

	return (
		<div
			ref={canvasRef}
			className="relative w-full h-full bg-gray-50 overflow-hidden"
			onDrop={onDrop}
			onDragOver={onDragOver}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onMouseLeave={handleMouseUp}
		>
			<svg
				className="absolute inset-0 w-full h-full pointer-events-none"
				style={{ zIndex: 1 }}
			>
				<defs>
					<marker
						id="arrowhead"
						markerWidth="10"
						markerHeight="7"
						refX="10"
						refY="3.5"
						orient="auto"
					>
						<polygon points="0 0, 10 3.5, 0 7" fill="#6366f1" />
					</marker>
				</defs>
				{renderEdges()}
			</svg>

			<div className="absolute inset-0" style={{ zIndex: 2 }}>
				{nodes.map((node) => (
					<FlowNode
						key={node.id}
						node={node}
						isSelected={selectedNode?.id === node.id}
						isConnecting={connectingFromNode === node.id}
						onMouseDown={(e: React.MouseEvent) => handleNodeMouseDown(e, node)}
						onDelete={() => onNodeDelete(node.id)}
						onConnect={() => onNodesConnect(node.id)}
						onNodeClick={() => onNodeClick(node.id)}
					/>
				))}
			</div>

			{nodes.length === 0 && (
				<div className="absolute inset-0 flex items-center justify-center text-gray-400">
					<div className="text-center">
						<div className="text-lg font-medium mb-2">Canvas is empty</div>
						<div className="text-sm">
							Drag node types from the left panel to get started
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
