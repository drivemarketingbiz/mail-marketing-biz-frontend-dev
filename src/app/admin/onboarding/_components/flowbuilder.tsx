"use client";

import { useState, useCallback } from "react";
import { NodeToolbar } from "./nodetoolbar";
import { Canvas } from "./canvas";
import { NodeProperties } from "./nodeproperties";

export interface Node {
	id: string;
	type: "welcome" | "tooltip" | "modal" | "checklist" | "form" | "redirect";
	position: { x: number; y: number };
	data: {
		title: string;
		content: string;
		settings: Record<string, any>;
	};
	connections: string[];
}

export interface Edge {
	id: string;
	source: string;
	target: string;
}

export function FlowBuilder() {
	const [nodes, setNodes] = useState<Node[]>([]);
	const [edges, setEdges] = useState<Edge[]>([]);
	const [selectedNode, setSelectedNode] = useState<Node | null>(null);
	const [draggedNodeType, setDraggedNodeType] = useState<string | null>(null);
	const [connectingFromNode, setConnectingFromNode] = useState<string | null>(
		null
	);

	const addNode = useCallback(
		(type: Node["type"], position: { x: number; y: number }) => {
			const newNode: Node = {
				id: `node-${Date.now()}`,
				type,
				position,
				data: {
					title: getDefaultTitle(type),
					content: getDefaultContent(type),
					settings: {},
				},
				connections: [],
			};
			setNodes((prev) => [...prev, newNode]);
		},
		[]
	);

	const updateNode = useCallback((nodeId: string, updates: Partial<Node>) => {
		setNodes((prev) =>
			prev.map((node) => (node.id === nodeId ? { ...node, ...updates } : node))
		);
	}, []);

	const deleteNode = useCallback(
		(nodeId: string) => {
			setNodes((prev) => prev.filter((node) => node.id !== nodeId));
			setEdges((prev) =>
				prev.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
			);
			if (selectedNode?.id === nodeId) {
				setSelectedNode(null);
			}
		},
		[selectedNode]
	);

	const connectNodes = useCallback(
		(sourceId: string, targetId: string) => {
			const edgeId = `edge-${sourceId}-${targetId}`;
			if (!edges.find((edge) => edge.id === edgeId)) {
				setEdges((prev) => [
					...prev,
					{ id: edgeId, source: sourceId, target: targetId },
				]);
			}
		},
		[edges]
	);

	const handleNodeConnect = useCallback(
		(nodeId: string) => {
			if (connectingFromNode && connectingFromNode !== nodeId) {
				connectNodes(connectingFromNode, nodeId);
				setConnectingFromNode(null);
			} else {
				setConnectingFromNode(nodeId);
			}
		},
		[connectingFromNode, connectNodes]
	);

	const handleNodeClick = useCallback(
		(nodeId: string) => {
			if (connectingFromNode) {
				if (connectingFromNode !== nodeId) {
					connectNodes(connectingFromNode, nodeId);
				}
				setConnectingFromNode(null);
			}
		},
		[connectingFromNode, connectNodes]
	);

	const handleCanvasDrop = useCallback(
		(event: React.DragEvent) => {
			event.preventDefault();
			if (draggedNodeType) {
				const rect = event.currentTarget.getBoundingClientRect();
				const position = {
					x: event.clientX - rect.left,
					y: event.clientY - rect.top,
				};
				addNode(draggedNodeType as Node["type"], position);
				setDraggedNodeType(null);
			}
		},
		[draggedNodeType, addNode]
	);

	return (
		<div className="flex h-full">
			<NodeToolbar onNodeDragStart={setDraggedNodeType} />

			<div className="flex-1 relative">
				<Canvas
					nodes={nodes}
					edges={edges}
					selectedNode={selectedNode}
					connectingFromNode={connectingFromNode}
					onNodeSelect={setSelectedNode}
					onNodeMove={updateNode}
					onNodeDelete={deleteNode}
					onNodesConnect={handleNodeConnect}
					onNodeClick={handleNodeClick}
					onDrop={handleCanvasDrop}
					onDragOver={(e: React.DragEvent) => e.preventDefault()}
				/>
			</div>

			{selectedNode && (
				<NodeProperties
					node={selectedNode}
					onNodeUpdate={updateNode}
					onClose={() => setSelectedNode(null)}
				/>
			)}
		</div>
	);
}

function getDefaultTitle(type: Node["type"]): string {
	const titles = {
		welcome: "Welcome Message",
		tooltip: "Tooltip Guide",
		modal: "Modal Dialog",
		checklist: "Task Checklist",
		form: "Data Collection",
		redirect: "Page Redirect",
	};
	return titles[type];
}

function getDefaultContent(type: Node["type"]): string {
	const contents = {
		welcome: "Welcome to our platform! Let's get you started.",
		tooltip: "Click here to learn more about this feature.",
		modal: "This modal will show important information.",
		checklist: "Complete these tasks to get started.",
		form: "Please fill out the following information.",
		redirect: "You will be redirected to the next page.",
	};
	return contents[type];
}
