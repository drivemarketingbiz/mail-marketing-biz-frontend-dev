"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CopyIcon, LinkIcon, RefreshCw } from "lucide-react";
import { Response } from "@/interfaces/response";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function SignInLinkSettings() {
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const { data: signInLinkData, refetch: refetchSignInLink } = useApiQuery<
		Response<{
			expiresAt: string;
			hasActiveLink: boolean;
			signinLink: string;
		}>
	>(["signInLink"], "/auth/active-signin-link");

	const { mutate: generateLink, isPending } = useApiMutation<
		Response<{ signInLink: string }>
	>("/auth/generate-signin-link", "POST", {
		onSuccess: (data) => {
			refetchSignInLink();
			toast({
				title: "Sign-in Link Generated",
				description: "Your new sign-in link has been generated successfully.",
			});
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const handleCopy = () => {
		if (!signInLinkData?.data.signinLink) return;
		navigator.clipboard.writeText(signInLinkData.data.signinLink);
		toast({
			title: "Copied to Clipboard",
			description: "Sign-in link has been copied to clipboard.",
		});
	};

	const handleGenerate = () => {
		generateLink({ params: {}, body: {} });
	};

	// Format expiration date
	const formatExpirationDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleString();
	};

	return (
		<div className="space-y-4">
			<h3 className="text-lg font-medium">Magic Sign-in Link</h3>

			{signInLinkData?.data.hasActiveLink ? (
				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<Input
							value={signInLinkData.data.signinLink}
							readOnly
							className="font-mono text-xs"
						/>
						<Button
							variant="outline"
							size="icon"
							onClick={handleCopy}
							title="Copy to clipboard"
						>
							<CopyIcon className="h-4 w-4" />
						</Button>
					</div>
					<div className="flex items-center justify-between">
						<p className="text-sm text-muted-foreground">
							Expires: {formatExpirationDate(signInLinkData.data.expiresAt)}
						</p>
						<Button
							variant="outline"
							size="sm"
							onClick={handleGenerate}
							loading={isPending}
							className="flex items-center gap-1"
						>
							<RefreshCw className="h-3 w-3" />
							Regenerate
						</Button>
					</div>
				</div>
			) : (
				<Alert>
					<LinkIcon className="h-4 w-4" />
					<AlertTitle>No Active Sign-in Link</AlertTitle>
					<AlertDescription>
						Generate a temporary link that allows you to sign in without a
						password.
					</AlertDescription>
					<Button onClick={handleGenerate} loading={isPending} className="mt-2">
						Generate Sign-in Link
					</Button>
				</Alert>
			)}
		</div>
	);
}
