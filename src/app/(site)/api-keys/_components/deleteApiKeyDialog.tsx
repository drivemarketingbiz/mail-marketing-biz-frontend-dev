"use client";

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
import { ApiKey } from "@/interfaces/api-key";
import { useToast } from "@/components/ui/use-toast";

interface DeleteApiKeyDialogProps {
	apiKey: ApiKey | null;
	onClose: () => void;
	onSuccess: () => void;
}

export default function DeleteApiKeyDialog({
	apiKey,
	onClose,
	onSuccess,
}: DeleteApiKeyDialogProps) {
	const { toast } = useToast();

	const { mutate: deleteApiKey, isPending } = useApiMutation(
		(params: { id: string }) => `/api-keys/${params.id}`,
		"DELETE",
		{
			onSuccess: () => {
				toast({
					title: "API key deleted",
					description: "The API key has been deleted successfully",
				});
				onSuccess();
				onClose();
			},
			onError: (error) => {
				toast({
					variant: "destructive",
					title: "Error deleting API key",
					description:
						error.response?.data?.meta?.errors?.[0] || "An error occurred",
				});
			},
		}
	);

	const handleDelete = () => {
		if (apiKey) {
			deleteApiKey({ params: { id: apiKey.id }, body: {} });
		}
	};

	return (
		<AlertDialog open={!!apiKey} onOpenChange={onClose}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete API Key</AlertDialogTitle>
					<AlertDialogDescription>
						Are you sure you want to delete this API key? This action cannot be
						undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel>Cancel</AlertDialogCancel>
					<AlertDialogAction onClick={handleDelete} disabled={isPending}>
						Delete
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
