"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { LinkIcon } from "lucide-react";

interface LinkButtonProps {
	onInsertLink: (url: string) => void;
}

export function LinkButton({ onInsertLink }: LinkButtonProps) {
	const [url, setUrl] = useState("");
	const [isOpen, setIsOpen] = useState(false);

	const handleInsert = () => {
		if (url.trim()) {
			// Ensure URL has a protocol
			let formattedUrl = url;
			if (!/^https?:\/\//i.test(url)) {
				formattedUrl = `https://${url}`;
			}
			onInsertLink(formattedUrl);
			setUrl("");
			setIsOpen(false);
		}
	};

	return (
		<Popover open={isOpen} onOpenChange={setIsOpen}>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm" className="gap-2">
					<LinkIcon className="h-4 w-4" />
					Add Link
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-80 p-4" align="start">
				<div className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="link-url">Link URL</Label>
						<Input
							id="link-url"
							placeholder="https://example.com"
							value={url}
							onChange={(e) => setUrl(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									handleInsert();
								}
							}}
						/>
					</div>
					<div className="flex justify-end">
						<Button type="button" onClick={handleInsert}>
							Insert
						</Button>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

export default LinkButton;
