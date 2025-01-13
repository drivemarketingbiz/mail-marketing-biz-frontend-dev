"use client";

import { useParams } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Webhook } from "@/interfaces/webhook";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { WebhookList } from "./_components/webhookList";
import { WebhookGuide } from "./_components/webhookGuide";
import { useState } from "react";
import CreateWebhookDialog from "./_components/createWebhookDialog";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";

export default function WebhooksPage() {
	const params = useParams();
	const listId = params.id as string;
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

	const {
		data: webhooks,
		isFetching,
		refetch,
	} = useApiQuery<Response<Webhook[]>>(
		["webhooks", listId],
		`/contacts/lists/${listId}/webhooks`
	);

	const { mutate: createWebhook, isPending: isCreating } = useApiMutation<
		Webhook,
		{ description: string }
	>(`/contacts/lists/${listId}/webhook`, "POST", {
		onSuccess: () => {
			toast({
				title: "Webhook created",
				description: "Your new webhook endpoint has been created successfully.",
			});
			refetch();
			setIsCreateDialogOpen(false);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleCreateWebhook = (data: { description: string }) => {
		createWebhook({
			params: {},
			body: data,
		});
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-6">
			<div className="w-full flex items-center justify-between">
				<PageHeader title="Webhook Integration" />
				<Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
					<PlusIcon className="h-4 w-4" />
					Add Webhook
				</Button>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
				<div className="lg:col-span-2">
					<WebhookList
						webhooks={webhooks?.data ?? []}
						isLoading={isFetching}
						onRefresh={refetch}
					/>
				</div>
				<div className="lg:col-span-1">
					<WebhookGuide />
				</div>
			</div>

			<CreateWebhookDialog
				isOpen={isCreateDialogOpen}
				onClose={() => setIsCreateDialogOpen(false)}
				onSubmit={handleCreateWebhook}
				isSubmitting={isCreating}
			/>
		</div>
	);
}
