"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CopyIcon, LinkIcon, RefreshCw, KeyRound, Clock } from "lucide-react";
import { Response } from "@/interfaces/response";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface SignInLinkSettingsProps {
	hideTitle?: boolean;
	hideDescription?: boolean;
}

export default function SignInLinkSettings({
	hideTitle = false,
	hideDescription = false,
}: SignInLinkSettingsProps) {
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

	// Calculate time remaining
	const getTimeRemaining = (dateString: string) => {
		const expirationDate = new Date(dateString);
		const now = new Date();
		const diffMs = expirationDate.getTime() - now.getTime();

		if (diffMs <= 0) return "Expired";

		const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
		const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

		if (diffHrs > 0) {
			return `${diffHrs}h ${diffMins}m remaining`;
		} else {
			return `${diffMins} minutes remaining`;
		}
	};

	return (
		<div className="space-y-4">
			{!hideTitle && (
				<h3 className="text-lg font-medium">Magic Sign-in Link</h3>
			)}

			{!hideDescription && (
				<p className="text-sm text-muted-foreground">
					Generate a temporary link that allows you to sign in without a
					password.
				</p>
			)}

			{signInLinkData?.data.hasActiveLink ? (
				<div className="space-y-4">
					<div className="flex flex-col gap-3">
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

						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Clock className="h-4 w-4" />
							<span>{getTimeRemaining(signInLinkData.data.expiresAt)}</span>
						</div>
					</div>

					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<Badge variant="outline" className="text-xs">
								Expires: {formatExpirationDate(signInLinkData.data.expiresAt)}
							</Badge>
						</div>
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
				<div className="bg-muted/50 rounded-lg p-4 border border-dashed">
					<div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
						<div className="flex items-start gap-3">
							<KeyRound className="h-5 w-5 text-muted-foreground mt-0.5" />
							<div>
								<h4 className="font-medium text-sm">No Active Sign-in Link</h4>
								<p className="text-sm text-muted-foreground mt-1">
									Create a secure link to quickly access your account
								</p>
							</div>
						</div>
						<Button
							onClick={handleGenerate}
							loading={isPending}
							size="sm"
							className="whitespace-nowrap"
						>
							Generate Link
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
