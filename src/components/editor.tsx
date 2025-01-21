"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Button } from "./ui/button";
import {
	Bold,
	Italic,
	Strikethrough,
	List,
	ListOrdered,
	Link as LinkIcon,
	Undo,
	Redo,
} from "lucide-react";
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
			const range = selection?.getRangeAt(0);
			const start = range?.startOffset;
			const end = range?.endOffset;

			editorRef.current.innerHTML = value;

			// Restore cursor position
			if (range && selection && start !== undefined && end !== undefined) {
				range.setStart(editorRef.current, start);
				range.setEnd(editorRef.current, end);
				selection.removeAllRanges();
				selection.addRange(range);
			}
		}
	}, [value]);

	const focusEditor = () => {
		if (editorRef.current) {
			editorRef.current.focus();
			if (!window.getSelection()?.rangeCount) {
				const range = document.createRange();
				range.selectNodeContents(editorRef.current);
				range.collapse(false);
				const selection = window.getSelection();
				if (selection) {
					selection.removeAllRanges();
					selection.addRange(range);
				}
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
