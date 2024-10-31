"use client";

import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IoCloudUploadOutline, IoDocumentTextOutline } from "react-icons/io5";
import { cn } from "@/lib/utils";

interface CSVUploadDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onUpload: (file: File) => void;
	isUploading: boolean;
}

const CSVUploadDialog: React.FC<CSVUploadDialogProps> = ({
	isOpen,
	onClose,
	onUpload,
	isUploading,
}) => {
	const [file, setFile] = useState<File | null>(null);

	useEffect(() => {
		if (!isOpen) {
			setFile(null);
		}
	}, [isOpen]);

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

	const handleUpload = async () => {
		if (file) {
			onUpload(file);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upload CSV File</DialogTitle>
					<DialogDescription>
						Upload a CSV file containing email addresses to verify. The file
						should have an email column.
					</DialogDescription>
				</DialogHeader>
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
				<div className="flex justify-end mt-4">
					<Button onClick={onClose} variant="outline" className="mr-2">
						Cancel
					</Button>
					<Button onClick={handleUpload} loading={isUploading}>
						Upload
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default CSVUploadDialog;
