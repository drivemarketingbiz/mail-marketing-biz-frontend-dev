import { Webhook } from "@/interfaces/webhook";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, MoreVertical, RefreshCcw, WebhookIcon } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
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
import { useState } from "react";

interface WebhookListProps {
	webhooks: Webhook[];
	isLoading: boolean;
	onRefresh: () => void;
}

export function WebhookList({
	webhooks,
	isLoading,
	onRefresh,
}: WebhookListProps) {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [webhookToToggle, setWebhookToToggle] = useState<Webhook | null>(null);

	const { mutate: toggleWebhook, isPending: isToggling } = useApiMutation<
		Webhook,
		{ isActive: boolean },
		{ id: string }
	>((params) => `/contacts/webhook/${params.id}/toggle`, "PATCH", {
		onSuccess: (data) => {
			toast({
				title: `Webhook ${data.isActive ? "enabled" : "disabled"}`,
				description: `The webhook has been ${
					data.isActive ? "enabled" : "disabled"
				} successfully.`,
			});
			onRefresh();
			setWebhookToToggle(null);
		},
		onError: (error) => {
			showErrorToast(error);
			setWebhookToToggle(null);
		},
	});

	const handleToggleConfirm = () => {
		if (webhookToToggle) {
			toggleWebhook({
				params: { id: webhookToToggle.id },
				body: { isActive: !webhookToToggle.isActive },
			});
		}
	};

	const copyToClipboard = (text: string, label: string) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied!",
			description: `${label} has been copied to your clipboard.`,
		});
	};

	if (isLoading) {
		return (
			<Card className="w-full h-[300px] flex items-center justify-center">
				<div className="flex flex-col items-center gap-2">
					<div className="animate-spin">
						<WebhookIcon className="h-8 w-8 text-muted-foreground" />
					</div>
					<p className="text-sm text-muted-foreground">Loading webhooks...</p>
				</div>
			</Card>
		);
	}

	if (!webhooks?.length) {
		return (
			<Card className="w-full h-[300px]">
				<CardHeader>
					<CardTitle>No Webhooks</CardTitle>
					<CardDescription>
						You haven't created any webhooks for this contact list yet.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col items-center justify-center gap-4 h-[200px]">
					<WebhookIcon className="h-12 w-12 text-muted-foreground" />
					<p className="text-sm text-muted-foreground text-center max-w-[300px]">
						Create a webhook to receive real-time updates when contacts are
						added or modified.
					</p>
					<Button
						onClick={() => onRefresh()}
						variant="outline"
						className="gap-2"
						loading={isLoading}
					>
						<RefreshCcw className="h-4 w-4" />
						Refresh
					</Button>
				</CardContent>
			</Card>
		);
	}

	return (
		<>
			<div className="space-y-4">
				{webhooks.map((webhook) => (
					<Card key={webhook.id}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<div className="space-y-1">
								<CardTitle className="text-sm font-medium">
									Webhook Endpoint
								</CardTitle>
								<CardDescription>{webhook.description}</CardDescription>
							</div>
							<div className="flex items-center gap-2">
								<Badge variant={webhook.isActive ? "default" : "secondary"}>
									{webhook.isActive ? "Active" : "Inactive"}
								</Badge>
								<DropdownMenu>
									<DropdownMenuTrigger asChild>
										<Button variant="ghost" className="h-8 w-8 p-0">
											<MoreVertical className="h-4 w-4" />
										</Button>
									</DropdownMenuTrigger>
									<DropdownMenuContent align="end">
										<DropdownMenuLabel>Actions</DropdownMenuLabel>
										<DropdownMenuItem
											onClick={() =>
												copyToClipboard(webhook.webhookUrl, "Webhook URL")
											}
										>
											Copy Webhook URL
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={() =>
												copyToClipboard(webhook.secretKey, "Secret Key")
											}
										>
											Copy Secret Key
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem
											onClick={() => setWebhookToToggle(webhook)}
											className={webhook.isActive ? "text-destructive" : ""}
										>
											{webhook.isActive ? "Disable" : "Enable"} Webhook
										</DropdownMenuItem>
									</DropdownMenuContent>
								</DropdownMenu>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<span className="text-sm font-medium">Webhook URL</span>
										<Button
											variant="ghost"
											size="sm"
											className="h-8 px-2"
											onClick={() =>
												copyToClipboard(webhook.webhookUrl, "Webhook URL")
											}
										>
											<Copy className="h-4 w-4" />
										</Button>
									</div>
									<code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
										{webhook.webhookUrl}
									</code>
								</div>
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<span className="text-sm font-medium">Secret Key</span>
										<Button
											variant="ghost"
											size="sm"
											className="h-8 px-2"
											onClick={() =>
												copyToClipboard(webhook.secretKey, "Secret Key")
											}
										>
											<Copy className="h-4 w-4" />
										</Button>
									</div>
									<code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm">
										{webhook.secretKey}
									</code>
								</div>

								<p className="text-sm pt-2 font-medium w-full text-right">
									Created at {new Date(webhook.createdAt).toLocaleDateString()}
								</p>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<AlertDialog
				open={!!webhookToToggle}
				onOpenChange={() => setWebhookToToggle(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{webhookToToggle?.isActive ? "Disable" : "Enable"} Webhook
						</AlertDialogTitle>
						<AlertDialogDescription>
							{webhookToToggle?.isActive
								? "This will stop sending updates to this webhook endpoint. You can re-enable it later."
								: "This will resume sending updates to this webhook endpoint."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleToggleConfirm}
							disabled={isToggling}
						>
							{isToggling
								? "Processing..."
								: webhookToToggle?.isActive
								? "Disable"
								: "Enable"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
