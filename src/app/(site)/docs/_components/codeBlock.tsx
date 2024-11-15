"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Copy } from "lucide-react";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface CodeBlockProps {
	code: string;
	language: string;
	showLineNumbers?: boolean;
	className?: string;
}

export default function CodeBlock({
	code,
	language,
	showLineNumbers = true,
	className,
}: CodeBlockProps) {
	const [copied, setCopied] = useState(false);

	const copyToClipboard = () => {
		navigator.clipboard.writeText(code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className={cn("relative", className)}>
			<Button
				size="sm"
				variant="ghost"
				className="absolute right-2 top-2"
				onClick={copyToClipboard}
			>
				<Copy className="h-4 w-4" />
				<span className="sr-only">Copy code</span>
			</Button>
			<SyntaxHighlighter
				language={language}
				style={oneDark}
				showLineNumbers={showLineNumbers}
				customStyle={{
					margin: 0,
					borderRadius: "0.5rem",
					padding: "1.5rem",
				}}
			>
				{code}
			</SyntaxHighlighter>
		</div>
	);
}
