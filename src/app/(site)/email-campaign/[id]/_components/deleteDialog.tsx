"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";

interface DeleteDialogProps {
	campaignId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const DeleteDialog = ({
	campaignId,
	open,
	onOpenChange,
}: DeleteDialogProps) => {
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isDeleting, setIsDeleting] = useState(false);

	const { mutate: deleteCampaign } = useApiMutation<
		unknown,
		{},
		{ id: string }
	>((params) => `/email-campaigns/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Campaign deleted",
				description: "The campaign has been deleted successfully.",
			});
			router.push("/email-campaign");
		},
		onError: (error) => {
			showErrorToast(error);
			setIsDeleting(false);
		},
	});

	const handleDelete = () => {
		setIsDeleting(true);
		deleteCampaign({
			params: { id: campaignId },
			body: {},
		});
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						Are you sure you want to delete this campaign?
					</AlertDialogTitle>
					<AlertDialogDescription>
						This action cannot be undone. This will permanently delete the
						campaign and all its data.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
						{isDeleting ? "Deleting..." : "Delete Campaign"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

export default DeleteDialog;
