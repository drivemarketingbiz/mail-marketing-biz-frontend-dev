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
import { useEffect } from "react";

interface EditorProps {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
}

export function Editor({ value, onChange, placeholder }: EditorProps) {
	const editor = useEditor({
		extensions: [
			StarterKit,
			Link.configure({
				openOnClick: false,
				HTMLAttributes: {
					class: "text-primary underline",
				},
			}),
			Placeholder.configure({
				placeholder: placeholder || "Write something...",
			}),
		],
		content: value || "",
		editorProps: {
			attributes: {
				class:
					"min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 prose prose-sm max-w-none",
			},
		},
		onUpdate: ({ editor }) => {
			const html = editor.getHTML();
			const isEmptyContent = html === "<p></p>" || html === "";
			onChange(isEmptyContent ? "" : html);
		},
	});

	useEffect(() => {
		if (editor && value !== editor.getHTML()) {
			editor.commands.setContent(value || "");
		}
	}, [value, editor]);

	if (!editor) {
		return null;
	}

	return (
		<div className="space-y-2">
			<div className="flex flex-wrap gap-2 p-1 bg-muted rounded-md">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().toggleBold().run()}
					className={editor.isActive("bold") ? "bg-accent" : ""}
				>
					<Bold className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().toggleItalic().run()}
					className={editor.isActive("italic") ? "bg-accent" : ""}
				>
					<Italic className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().toggleStrike().run()}
					className={editor.isActive("strike") ? "bg-accent" : ""}
				>
					<Strikethrough className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().toggleBulletList().run()}
					className={editor.isActive("bulletList") ? "bg-accent" : ""}
				>
					<List className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().toggleOrderedList().run()}
					className={editor.isActive("orderedList") ? "bg-accent" : ""}
				>
					<ListOrdered className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => {
						const url = window.prompt("Enter URL");
						if (url) {
							editor.chain().focus().setLink({ href: url }).run();
						}
					}}
					className={editor.isActive("link") ? "bg-accent" : ""}
				>
					<LinkIcon className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().undo().run()}
				>
					<Undo className="h-4 w-4" />
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					onClick={() => editor.chain().focus().redo().run()}
				>
					<Redo className="h-4 w-4" />
				</Button>
			</div>
			<EditorContent editor={editor} />
		</div>
	);
}
