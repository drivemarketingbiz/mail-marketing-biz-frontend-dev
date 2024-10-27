"use client";

import React from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface VerifyEmailsDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onVerify: () => void;
	emailCount: number;
}

const VerifyEmailsDialog: React.FC<VerifyEmailsDialogProps> = ({
	isOpen,
	onClose,
	onVerify,
	emailCount,
}) => {
	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Verify Emails</DialogTitle>
					<DialogDescription>
						You are about to verify {emailCount} email
						{emailCount !== 1 ? "s" : ""}. This process will check the validity
						of the email addresses collected from your scraping job.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<Button variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button onClick={onVerify}>Start Verification</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default VerifyEmailsDialog;
