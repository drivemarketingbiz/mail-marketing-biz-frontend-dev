"use client";

import { useState } from "react";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CopyIcon, LinkIcon, RefreshCw } from "lucide-react";
import { Response } from "@/interfaces/response";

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
			title: "Copied!",
			description: "Sign-in link copied to clipboard",
		});
	};

	const handleGenerate = () => {
		generateLink({ params: {}, body: {} });
	};

	return (
		<Card className="w-full">
			<CardHeader>
				<div className="flex items-center justify-between">
					<div className="space-y-1">
						<CardTitle className="text-2xl">Sign-in Link</CardTitle>
						<CardDescription>
							Generate a secure link that you can use to sign in without a
							password
						</CardDescription>
					</div>
					<div className="flex items-center gap-2">
						<Badge
							variant={
								signInLinkData?.data.hasActiveLink ? "default" : "secondary"
							}
						>
							{signInLinkData?.data.hasActiveLink
								? "Link Generated"
								: "No Active Link"}
						</Badge>
					</div>
				</div>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					{signInLinkData?.data.hasActiveLink && (
						<div className="flex gap-2">
							<Input
								value={signInLinkData.data.signinLink}
								readOnly
								className="font-mono text-sm"
							/>
							<Button
								variant="outline"
								size="icon"
								onClick={handleCopy}
								className="shrink-0"
							>
								<CopyIcon className="h-4 w-4" />
							</Button>
						</div>
					)}
					<Button
						onClick={handleGenerate}
						className="w-full sm:w-auto"
						loading={isPending}
					>
						{signInLinkData?.data.hasActiveLink ? (
							<>
								<RefreshCw className="mr-2 h-4 w-4" />
								Regenerate Link
							</>
						) : (
							<>
								<LinkIcon className="mr-2 h-4 w-4" />
								Generate Sign-in Link
							</>
						)}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
