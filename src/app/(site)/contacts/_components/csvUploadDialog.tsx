import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IoCloudUploadOutline, IoDocumentTextOutline } from "react-icons/io5";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiMutation } from "@/hooks/useApi";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
	FormDescription,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";

interface CSVUploadDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess: () => void;
	mode?: "create" | "import";
	existingListId?: string;
}

const formSchema = z.object({
	name: z.string().min(2, "List name must be at least 2 characters"),
	autoVerify: z.boolean().default(false),
});

const CSVUploadDialog: React.FC<CSVUploadDialogProps> = ({
	isOpen,
	onClose,
	onSuccess,
	mode = "create",
	existingListId,
}) => {
	const [file, setFile] = useState<File | null>(null);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: `The List ${Math.floor(Math.random() * 1000000)}`,
			autoVerify: false,
		},
	});

	const { mutate: uploadCSV, isPending: isUploading } = useApiMutation<
		unknown,
		FormData,
		{}
	>(
		() =>
			mode === "create"
				? `/contacts/import`
				: `/contacts/${existingListId}/import`,
		"POST",
		{
			onSuccess: () => {
				toast({
					title: "Success",
					description:
						mode === "create"
							? "Contact list created successfully."
							: "Contacts imported successfully.",
				});
				onSuccess();
				onClose();
				form.reset();
				setFile(null);
			},
			onError: (error) => {
				showErrorToast(error);
			},
		}
	);

	const onDrop = useCallback((acceptedFiles: File[]) => {
		if (acceptedFiles.length > 0) {
			setFile(acceptedFiles[0]);
		}
	}, []);

	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		onDrop,
		accept: {
			"text/csv": [".csv"],
		},
		multiple: false,
		maxSize: 5 * 1024 * 1024, // 5MB
	});

	const handleUpload = async (values: z.infer<typeof formSchema>) => {
		if (!file) {
			toast({
				title: "No file selected",
				description: "Please select a CSV file to upload",
				variant: "destructive",
			});
			return;
		}

		const formData = new FormData();
		formData.append("file", file);
		formData.append("listName", values.name);
		formData.append("autoVerify", values.autoVerify.toString());

		uploadCSV({ params: {}, body: formData });
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "Upload Contact List" : "Import Contacts"}
					</DialogTitle>
					<DialogDescription>
						{mode === "create"
							? "Upload a CSV file containing contact information. The file must include an email column."
							: "Import additional contacts from a CSV file. The file must include an email column."}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleUpload)}
						className="space-y-4"
					>
						{mode === "create" && (
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>List Name</FormLabel>
										<FormControl>
											<Input placeholder="Enter list name" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						)}

						<div
							{...getRootProps()}
							className={cn(
								"border-2 border-dashed border-gray-300 rounded-md p-6 text-center cursor-pointer transition-colors",
								isDragActive && "border-primary bg-primary/5"
							)}
						>
							<input {...getInputProps()} />
							{isDragActive ? (
								<p>Drop the CSV file here ...</p>
							) : (
								<p className="text-sm text-muted-foreground">
									Drag and drop your CSV file here, or click to select a file
								</p>
							)}
							<IoCloudUploadOutline className="mx-auto mt-4 h-12 w-12 text-gray-400" />
							<div className="mt-2 text-sm text-gray-500">
								Maximum file size: 5MB
							</div>
						</div>

						{file && (
							<div className="mt-2 text-sm">
								<p className="font-medium">Selected file:</p>
								<div className="flex items-center gap-2 mt-1">
									<IoDocumentTextOutline className="h-4 w-4" />
									<span>{file.name}</span>
									<span className="text-gray-500">
										({(file.size / 1024).toFixed(1)} KB)
									</span>
								</div>
							</div>
						)}

						<FormField
							control={form.control}
							name="autoVerify"
							render={({ field }) => (
								<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
									<div className="space-y-0.5">
										<FormLabel className="text-base">
											Auto Verify Emails
										</FormLabel>
										<FormDescription>
											Automatically verify emails as they are imported
										</FormDescription>
									</div>
									<FormControl>
										<Switch
											checked={field.value}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>

						<div className="flex justify-end gap-2">
							<Button variant="outline" onClick={onClose} type="button">
								Cancel
							</Button>
							<Button type="submit" loading={isUploading}>
								Upload
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};

export default CSVUploadDialog;
