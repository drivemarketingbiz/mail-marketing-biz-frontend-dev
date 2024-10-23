"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IoCloudUploadOutline } from "react-icons/io5";

interface CSVUploadDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onUpload: (file: File) => void;
}

const CSVUploadDialog: React.FC<CSVUploadDialogProps> = ({
	isOpen,
	onClose,
	onUpload,
}) => {
	const [file, setFile] = useState<File | null>(null);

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
	});

	const handleUpload = () => {
		if (file) {
			onUpload(file);
			onClose();
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upload CSV File</DialogTitle>
				</DialogHeader>
				<div
					{...getRootProps()}
					className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center cursor-pointer"
				>
					<input {...getInputProps()} />
					{isDragActive ? (
						<p>Drop the CSV file here ...</p>
					) : (
						<p>
							Drag &apos;n&apos; drop a CSV file here, or click to select a file
						</p>
					)}
					<IoCloudUploadOutline className="mx-auto mt-4 h-12 w-12 text-gray-400" />
				</div>
				{file && <p className="mt-2">Selected file: {file.name}</p>}
				<div className="flex justify-end mt-4">
					<Button onClick={onClose} variant="outline" className="mr-2">
						Cancel
					</Button>
					<Button onClick={handleUpload} disabled={!file}>
						Upload
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default CSVUploadDialog;
