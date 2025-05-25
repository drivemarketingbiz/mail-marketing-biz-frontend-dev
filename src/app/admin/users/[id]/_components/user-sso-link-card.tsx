"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import {
	Link,
	Copy,
	Trash2,
	Plus,
	ExternalLink,
	CheckCircle,
	AlertTriangle,
} from "lucide-react";
import { User } from "@/lib/getCurrentUser";
import { Response } from "@/interfaces/response";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

interface UserSsoLinkCardProps {
	user: User;
}

interface SsoLinkResponse {
	signinLink: string;
	userId: string;
	userEmail: string;
	generatedAt: string;
}

interface ActiveSsoLinkResponse {
	hasActiveLink: boolean;
	link?: string;
	createdAt?: string;
}

export function UserSsoLinkCard({ user }: UserSsoLinkCardProps) {
	const [isGenerateDialogOpen, setIsGenerateDialogOpen] = useState(false);
	const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
	const [generatedLink, setGeneratedLink] = useState<string>("");

	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	// Fetch active SSO link
	const {
		data: activeLinkData,
		isFetching: isFetchingActiveLink,
		refetch: refetchActiveLink,
	} = useApiQuery<Response<ActiveSsoLinkResponse>>(
		["admin-user-sso-link", user.id],
		`/admin/users/${user.id}/sso-link`
	);

	// Generate SSO link mutation
	const generateSsoLinkMutation = useApiMutation<
		Response<SsoLinkResponse>,
		{},
		{ userId: string }
	>(
		(params: { userId: string }) =>
			`/admin/users/${params.userId}/generate-sso-link`,
		"POST",
		{
			onSuccess: (data) => {
				const link = data.data.signinLink;
				setGeneratedLink(link);
				setIsGenerateDialogOpen(false);
				setIsViewDialogOpen(true);
				refetchActiveLink();
				toast({
					title: "SSO link generated successfully",
					description: "The link is ready to be shared with the user.",
				});
			},
			onError: (error) => showErrorToast(error),
		}
	);

	// Deactivate SSO link mutation
	const deactivateSsoLinkMutation = useApiMutation<any, {}, { userId: string }>(
		(params: { userId: string }) => `/admin/users/${params.userId}/sso-link`,
		"DELETE",
		{
			onSuccess: () => {
				refetchActiveLink();
				toast({
					title: "SSO link deactivated",
					description: "The link is no longer valid and cannot be used.",
				});
			},
			onError: (error) => showErrorToast(error),
		}
	);

	const activeLink = activeLinkData?.data;
	const hasActiveLink = activeLink?.hasActiveLink || false;

	const handleGenerateLink = () => {
		if (user.isSuspended) {
			toast({
				title: "Cannot generate SSO link",
				description: "Cannot generate SSO link for suspended users.",
				variant: "destructive",
			});
			return;
		}
		setIsGenerateDialogOpen(true);
	};

	const handleConfirmGenerate = () => {
		generateSsoLinkMutation.mutate({
			params: { userId: user.id },
			body: {},
		});
	};

	const handleDeactivateLink = () => {
		deactivateSsoLinkMutation.mutate({
			params: { userId: user.id },
			body: {},
		});
	};

	const handleCopyLink = async (link: string) => {
		try {
			await navigator.clipboard.writeText(link);
			toast({
				title: "Link copied",
				description: "SSO link has been copied to clipboard.",
			});
		} catch (error) {
			toast({
				title: "Failed to copy",
				description: "Please copy the link manually.",
				variant: "destructive",
			});
		}
	};

	const handleOpenLink = (link: string) => {
		window.open(link, "_blank");
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleString();
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center space-x-2">
					<Link className="h-5 w-5" />
					<span>SSO Link Management</span>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<div>
							<Label className="text-sm font-medium">Active SSO Link</Label>
							<p className="text-sm text-muted-foreground">
								Direct sign-in link for this user
							</p>
						</div>
						<Badge variant={hasActiveLink ? "default" : "secondary"}>
							{isFetchingActiveLink
								? "Loading..."
								: hasActiveLink
								? "Active"
								: "None"}
						</Badge>
					</div>

					{hasActiveLink && activeLink?.createdAt && (
						<>
							<Separator />
							<div className="flex items-center justify-between">
								<div>
									<Label className="text-sm font-medium">Created</Label>
									<p className="text-sm text-muted-foreground">
										{formatDate(activeLink.createdAt)}
									</p>
								</div>
							</div>
						</>
					)}

					<Separator />

					<div className="flex flex-col gap-2">
						{hasActiveLink ? (
							<div className="flex gap-2">
								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													activeLink?.link && handleCopyLink(activeLink.link)
												}
												icon={<Copy className="h-4 w-4" />}
											>
												Copy Link
											</Button>
										</TooltipTrigger>
										<TooltipContent>
											<p>Copy SSO link to clipboard</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>

								<TooltipProvider>
									<Tooltip>
										<TooltipTrigger asChild>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													activeLink?.link && handleOpenLink(activeLink.link)
												}
												icon={<ExternalLink className="h-4 w-4" />}
											>
												Test Link
											</Button>
										</TooltipTrigger>
										<TooltipContent>
											<p>Open SSO link in new tab</p>
										</TooltipContent>
									</Tooltip>
								</TooltipProvider>

								<Button
									variant="destructive"
									size="sm"
									onClick={handleDeactivateLink}
									disabled={deactivateSsoLinkMutation.isPending}
									icon={<Trash2 className="h-4 w-4" />}
								>
									{deactivateSsoLinkMutation.isPending
										? "Deactivating..."
										: "Deactivate"}
								</Button>
							</div>
						) : (
							<Button
								onClick={handleGenerateLink}
								disabled={generateSsoLinkMutation.isPending || user.isSuspended}
								icon={<Plus className="h-4 w-4" />}
								className="w-full"
							>
								{generateSsoLinkMutation.isPending
									? "Generating..."
									: "Generate SSO Link"}
							</Button>
						)}

						{user.isSuspended && (
							<div className="flex items-center gap-2 p-3 rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
								<AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
								<p className="text-sm text-yellow-700 dark:text-yellow-300">
									Cannot generate SSO links for suspended users
								</p>
							</div>
						)}
					</div>
				</div>

				{/* Generate Confirmation Dialog */}
				<Dialog
					open={isGenerateDialogOpen}
					onOpenChange={setIsGenerateDialogOpen}
				>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Generate SSO Link</DialogTitle>
							<DialogDescription>
								This will{" "}
								{hasActiveLink
									? "replace the current SSO link with a"
									: "create a"}{" "}
								new SSO link for{" "}
								<strong>
									{user.firstName} {user.lastName}
								</strong>{" "}
								({user.email}).
								{hasActiveLink && " The current link will be deactivated."}
							</DialogDescription>
						</DialogHeader>
						<div className="flex justify-end space-x-2">
							<Button
								variant="outline"
								onClick={() => setIsGenerateDialogOpen(false)}
							>
								Cancel
							</Button>
							<Button
								onClick={handleConfirmGenerate}
								disabled={generateSsoLinkMutation.isPending}
							>
								{generateSsoLinkMutation.isPending
									? "Generating..."
									: "Generate Link"}
							</Button>
						</div>
					</DialogContent>
				</Dialog>

				{/* View Generated Link Dialog */}
				<Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
					<DialogContent className="max-w-2xl">
						<DialogHeader>
							<DialogTitle className="flex items-center gap-2">
								<CheckCircle className="h-5 w-5 text-green-600" />
								SSO Link Generated Successfully
							</DialogTitle>
							<DialogDescription>
								The SSO link for{" "}
								<strong>
									{user.firstName} {user.lastName}
								</strong>{" "}
								is ready. Share this link securely with the user.
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-4">
							<div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-md">
								<Label className="text-sm font-medium mb-2 block">
									Generated Link:
								</Label>
								<div className="flex items-start gap-2 flex-col">
									<code className="flex-1 text-sm bg-white dark:bg-gray-800 p-2 rounded border break-all">
										{generatedLink}
									</code>
									<Button
										variant="outline"
										size="sm"
										onClick={() => handleCopyLink(generatedLink)}
										icon={<Copy className="h-4 w-4" />}
										className="ml-auto"
									>
										Copy
									</Button>
								</div>
							</div>
							<div className="text-sm text-muted-foreground space-y-2">
								<div className="flex items-start gap-2">
									<AlertTriangle className="h-4 w-4 mt-0.5 text-yellow-600" />
									<div>
										<p className="font-medium">Security Notes:</p>
										<ul className="list-disc list-inside space-y-1 mt-1">
											<li>
												This link provides direct access to the user's account
											</li>
											<li>Share only through secure, private channels</li>
											<li>
												The link remains active until manually deactivated
											</li>
											<li>Consider deactivating after use for security</li>
										</ul>
									</div>
								</div>
							</div>
						</div>
						<div className="flex justify-between">
							<Button
								variant="outline"
								onClick={() => handleOpenLink(generatedLink)}
								icon={<ExternalLink className="h-4 w-4" />}
							>
								Test Link
							</Button>
							<Button onClick={() => setIsViewDialogOpen(false)}>Done</Button>
						</div>
					</DialogContent>
				</Dialog>
			</CardContent>
		</Card>
	);
}
