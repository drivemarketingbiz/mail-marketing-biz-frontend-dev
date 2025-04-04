import React from "react";
import { NodeViewProps, NodeViewWrapper } from "@tiptap/react";

export function VariableComponent({ node }: NodeViewProps) {
	const variableText = node.attrs.text || node.attrs.id || "";

	return (
		<NodeViewWrapper className="variable-tag" contentEditable={false}>
			<span style={{ fontSize: "0.75rem", color: "#3b82f6" }}>⚡</span>
			<span style={{ marginLeft: "0.25rem" }}>{variableText}</span>
		</NodeViewWrapper>
	);
}

export default VariableComponent;
