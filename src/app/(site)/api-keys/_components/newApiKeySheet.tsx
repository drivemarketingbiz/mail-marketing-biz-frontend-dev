"use client";

import { Button } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useState, useEffect } from "react";
import { ApiKey } from "@/interfaces/api-key";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Copy } from "lucide-react";
import { Response } from "@/interfaces/response";

const formSchema = z.object({
	name: z.string().min(3, "Name must be at least 3 characters"),
});

interface NewApiKeySheetProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess: () => void;
}

export default function NewApiKeySheet({
	isOpen,
	onClose,
	onSuccess,
}: NewApiKeySheetProps) {
	const [newKey, setNewKey] = useState<ApiKey | null>(null);
	const { toast } = useToast();

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
		},
	});

	useEffect(() => {
		if (!isOpen) {
			setNewKey(null);
			form.reset();
		}
	}, [isOpen]);

	const { mutate: createApiKey, isPending } = useApiMutation<
		Response<ApiKey>,
		z.infer<typeof formSchema>
	>("/api-keys", "POST", {
		onSuccess: (data) => {
			setNewKey(data.data);
			onSuccess();
			form.reset();
		},
		onError: (error) => {
			toast({
				variant: "destructive",
				title: "Error creating API key",
				description:
					error.response?.data?.meta?.errors?.[0] || "An error occurred",
			});
		},
	});

	const onSubmit = (values: z.infer<typeof formSchema>) => {
		createApiKey({ params: {}, body: values });
	};

	const copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied to clipboard",
			description: "API key has been copied to your clipboard",
		});
	};

	return (
		<Sheet open={isOpen} onOpenChange={onClose}>
			<SheetContent>
				<SheetHeader>
					<SheetTitle>Create New API Key</SheetTitle>
					<SheetDescription>
						Create a new API key to access the API programmatically.
					</SheetDescription>
				</SheetHeader>

				{newKey ? (
					<div className="mt-6 space-y-4">
						<Alert>
							<AlertDescription>
								Make sure to copy your API key now. You won&apos;t be able to
								see it again!
							</AlertDescription>
						</Alert>
						<div className="flex items-center gap-2">
							<Input value={newKey.key} readOnly />
							<Button size="icon" onClick={() => copyToClipboard(newKey.key)}>
								<Copy className="h-4 w-4" />
							</Button>
						</div>
						<Button className="w-full" onClick={onClose}>
							Done
						</Button>
					</div>
				) : (
					<Form {...form}>
						<form
							onSubmit={form.handleSubmit(onSubmit)}
							className="space-y-4 mt-6"
						>
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter API key name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<Button type="submit" className="w-full" loading={isPending}>
								Create API Key
							</Button>
						</form>
					</Form>
				)}
			</SheetContent>
		</Sheet>
	);
}
