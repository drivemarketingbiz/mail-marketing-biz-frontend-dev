"use client";

import { useEffect, useRef } from "react";
import { ClipboardEvent } from "react";

interface EditorProps {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	"data-editor-id"?: string;
	onFocus?: () => void;
}

export function Editor({
	value,
	onChange,
	placeholder,
	"data-editor-id": dataEditorId,
	onFocus,
}: EditorProps) {
	const editorRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (editorRef.current) {
			const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
				e.preventDefault();
				const text = e.clipboardData?.getData("text/plain") || "";
				document.execCommand("insertText", false, text);
			};

			const element = editorRef.current;
			element.addEventListener(
				"paste",
				handlePaste as unknown as EventListener
			);

			return () => {
				element.removeEventListener(
					"paste",
					handlePaste as unknown as EventListener
				);
			};
		}
	}, []);

	// Update content when value prop changes
	useEffect(() => {
		if (editorRef.current && value !== editorRef.current.innerHTML) {
			const selection = window.getSelection();
			let cursorPosition = 0;

			// Only try to get range if there is a selection
			if (selection && selection.rangeCount > 0) {
				const range = selection.getRangeAt(0);
				if (
					range.startContainer === editorRef.current ||
					editorRef.current.contains(range.startContainer)
				) {
					cursorPosition = range.startOffset;
				}
			}

			editorRef.current.innerHTML = value;

			// Restore cursor position if we had one
			if (selection && cursorPosition !== undefined) {
				try {
					const range = document.createRange();
					const textNode = editorRef.current.firstChild || editorRef.current;
					range.setStart(
						textNode,
						Math.min(cursorPosition, textNode.textContent?.length || 0)
					);
					range.collapse(true);
					selection.removeAllRanges();
					selection.addRange(range);
				} catch (e) {
					console.warn("Failed to restore cursor position:", e);
				}
			}
		}
	}, [value]);

	const focusEditor = () => {
		if (editorRef.current) {
			editorRef.current.focus();
			const selection = window.getSelection();

			// Only create a new range if there isn't one
			if (!selection?.rangeCount) {
				const range = document.createRange();
				const textNode = editorRef.current.firstChild || editorRef.current;
				range.selectNodeContents(textNode);
				range.collapse(false);
				selection?.removeAllRanges();
				selection?.addRange(range);
			}
		}
	};

	const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
		const content = e.currentTarget.innerHTML;
		if (content !== value) {
			onChange(content);
		}
	};

	return (
		<div className="relative">
			<div
				ref={editorRef}
				data-editor-id={dataEditorId}
				contentEditable
				dir="ltr"
				suppressContentEditableWarning
				className="min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-9 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground"
				onInput={handleInput}
				onFocus={() => {
					onFocus?.();
					focusEditor();
				}}
				onClick={focusEditor}
				data-placeholder={placeholder}
			/>
		</div>
	);
}
