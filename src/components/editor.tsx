"use client";

import {
	useRef,
	useState,
	useEffect,
	useCallback,
	useImperativeHandle,
	forwardRef,
} from "react";
import { MinimalTiptapEditor } from "./minimal-tiptap";
import { Content, Editor as TiptapEditor } from "@tiptap/react";
import { TooltipProvider } from "./ui/tooltip";

interface EditorProps {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	"data-editor-id"?: string;
	onFocus?: () => void;
}

export interface EditorRef {
	insertVariable: (variable: string) => void;
}

export const Editor = forwardRef<EditorRef, EditorProps>(function Editor(
	{ value, onChange, placeholder, "data-editor-id": dataEditorId, onFocus },
	ref
) {
	const editorRef = useRef<HTMLDivElement>(null);
	const [internalValue, setInternalValue] = useState(value);
	const isUpdatingRef = useRef(false);
	const tiptapEditorRef = useRef<TiptapEditor | null>(null);

	// Process the value to ensure variable tags are properly handled
	const processVariables = useCallback((htmlContent: string) => {
		// If the content already has correctly formatted variable tags, return as is
		if (htmlContent.includes('data-type="variable"')) {
			return htmlContent;
		}

		// Convert plain variable tags to proper TipTap variable nodes format
		return htmlContent.replace(
			/<span class="variable-tag"[^>]*contenteditable="false"[^>]*>⚡\s*([^<]+)<\/span>/g,
			(match, variableText) => {
				return `<span class="variable-tag" data-type="variable" data-id="${variableText}" data-text="${variableText}" contenteditable="false">⚡ ${variableText}</span>`;
			}
		);
	}, []);

	useEffect(() => {
		if (!isUpdatingRef.current) {
			const processedValue = processVariables(value);
			setInternalValue(processedValue);
		}
	}, [value, processVariables]);

	const handleChange = useCallback(
		(content: Content) => {
			if (content !== null) {
				const newValue = content.toString();

				// Prevent circular updates
				if (newValue !== value) {
					isUpdatingRef.current = true;
					setInternalValue(newValue);
					onChange(newValue);

					// Reset the flag after a small delay
					setTimeout(() => {
						isUpdatingRef.current = false;
					}, 0);
				}
			}
		},
		[value, onChange]
	);

	// Function to get editor reference
	const handleEditorReady = useCallback((editor: TiptapEditor) => {
		tiptapEditorRef.current = editor;
	}, []);

	// Expose methods via ref
	useImperativeHandle(
		ref,
		() => ({
			insertVariable: (variable: string) => {
				if (tiptapEditorRef.current) {
					// Focus the editor first
					tiptapEditorRef.current.commands.focus();

					// Insert variable using the Variable extension
					tiptapEditorRef.current.commands.insertVariable({
						id: `{{${variable}}}`, // Make sure we include the {{ }} wrapping
						text: variable,
					});

					// Add a space after the variable
					tiptapEditorRef.current.commands.insertContent(" ");
				}
			},
		}),
		[]
	);

	return (
		<div className="relative">
			<TooltipProvider>
				<MinimalTiptapEditor
					ref={editorRef}
					data-editor-id={dataEditorId}
					value={internalValue}
					onChange={handleChange}
					className="min-h-[400px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-9 focus-visible:ring-ring focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground"
					editorContentClassName="py-3"
					output="html"
					placeholder={placeholder || "Enter your description..."}
					autofocus={true}
					editable={true}
					onFocus={onFocus}
					editorClassName="focus:outline-none"
					throttleDelay={300}
					onEditorReady={handleEditorReady}
				/>
			</TooltipProvider>
		</div>
	);
});
