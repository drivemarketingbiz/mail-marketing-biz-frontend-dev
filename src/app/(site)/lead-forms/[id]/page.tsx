"use client";

import { useParams, useRouter } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import PageHeader from "@/components/pageheader";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import {
	Eye,
	Copy,
	Pencil,
	Send,
	CheckCircle,
	ShieldCheck,
	ExternalLink,
	Trash2,
	Check,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { ElementPreview } from "../builder/_components/elementPreviews";
import { CalendarIcon, RocketIcon } from "lucide-react";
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
import { useErrorToast } from "@/hooks/useErrorToast";
import { FormResponse } from "@/interfaces/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FormView() {
	const params = useParams();
	const router = useRouter();
	const { toast } = useToast();
	const [copied, setCopied] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [activeCodeTab, setActiveCodeTab] = useState("embed");

	const { data: formData, isLoading } = useApiQuery<Response<FormResponse>>(
		["form", params.id as string],
		`/forms/${params.id}`
	);

	const showErrorToast = useErrorToast();

	const { mutate: deleteForm, isPending: isDeleting } = useApiMutation(
		`/forms/${params.id}`,
		"DELETE",
		{
			onSuccess() {
				toast({
					title: "Form Deleted",
					description: "Your form has been permanently deleted.",
				});
				router.push("/lead-forms");
			},
			onError(error) {
				showErrorToast(error);
			},
		}
	);

	const handleCopyEmbed = () => {
		if (formData?.data.embedCode) {
			navigator.clipboard.writeText(formData.data.embedCode);
			setCopied(true);
			toast({
				title: "Copied!",
				description: "Embed code copied to clipboard",
			});
			setTimeout(() => setCopied(false), 2000);
		}
	};

	const handleCopyPopup = () => {
		if (formData?.data.popupCode) {
			navigator.clipboard.writeText(formData.data.popupCode);
			setCopied(true);
			toast({
				title: "Copied!",
				description: "Popup code copied to clipboard",
			});
			setTimeout(() => setCopied(false), 2000);
		}
	};

	const handlePreviewClick = () => {
		const previewData = {
			name: form.name,
			elements: form.elements,
			theme: {
				colors: form.theme,
			},
			complianceMessage: form.settings.complianceMessage,
			showTitle: form.settings.showTitle,
		};

		localStorage.setItem("formPreview", JSON.stringify(previewData));

		window.open("/preview", "_blank");
	};

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (!formData?.data) {
		return <div>Form not found</div>;
	}

	const form = formData.data.form;

	return (
		<div className="w-full space-y-6">
			<PageHeader
				title={form.name}
				description="View and manage your form"
				backButton
			>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						onClick={() => setShowDeleteDialog(true)}
						className="gap-2"
					>
						<Trash2 className="h-4 w-4" />
						Delete Form
					</Button>
					<Button
						variant="outline"
						onClick={handlePreviewClick}
						className="gap-2"
					>
						<Eye className="h-4 w-4" />
						Preview Form
					</Button>
					<Button variant="outline" onClick={handleCopyEmbed} className="gap-2">
						<Copy className="h-4 w-4" />
						{copied ? "Copied!" : "Embed Code"}
					</Button>
					<Button
						onClick={() => router.push(`/lead-forms/${form.id}/edit`)}
						className="gap-2"
					>
						<Pencil className="h-4 w-4" />
						Edit Form
					</Button>
					<Button
						onClick={() => router.push(`/lead-forms/${form.id}/submissions`)}
						className="gap-2"
					>
						<Eye className="h-4 w-4" />
						View Submissions
					</Button>
				</div>
			</PageHeader>

			<div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
				{/* Form Stats Overview */}
				<div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
					<Card className="p-4 flex items-center gap-4 border-l-4 border-l-primary">
						<div className="bg-primary/10 p-2 rounded-full">
							<Eye className="h-5 w-5 text-primary" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">Total Views</p>
							<p className="text-2xl font-semibold">{form.views}</p>
						</div>
					</Card>

					<Card className="p-4 flex items-center gap-4 border-l-4 border-l-primary">
						<div className="bg-primary/10 p-2 rounded-full">
							<CheckCircle className="h-5 w-5 text-primary" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">Status</p>
							<p className="text-lg font-medium capitalize">{form.status}</p>
						</div>
					</Card>

					<Card className="p-4 flex items-center gap-4 border-l-4 border-l-primary">
						<div className="bg-primary/10 p-2 rounded-full">
							<CalendarIcon className="h-5 w-5 text-primary" />
						</div>
						<div>
							<p className="text-sm text-muted-foreground">Created</p>
							<p className="text-lg font-medium">
								{format(new Date(form.createdAt), "MMM d, yyyy")}
							</p>
						</div>
					</Card>

					{form.publishedAt && (
						<Card className="p-4 flex items-center gap-4 border-l-4 border-l-primary">
							<div className="bg-primary/10 p-2 rounded-full">
								<RocketIcon className="h-5 w-5 text-primary" />
							</div>
							<div>
								<p className="text-sm text-muted-foreground">Published</p>
								<p className="text-lg font-medium">
									{format(new Date(form.publishedAt), "MMM d, yyyy")}
								</p>
							</div>
						</Card>
					)}
				</div>

				{/* Main Content */}
				<div className="lg:col-span-3 space-y-6">
					<Card>
						<CardHeader>
							<CardTitle>Form Elements</CardTitle>
							<CardDescription>Preview of your form fields</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							{form.elements.map((element, index) => {
								return (
									<div key={element.id} className="relative">
										<div className="absolute -left-4 top-1/2 -translate-y-1/2">
											<Badge variant="outline" className="rounded-full">
												{index + 1}
											</Badge>
										</div>
										<ElementPreview
											element={{
												...element,
												options: element.settings?.options?.map((opt) =>
													typeof opt === "string" ? opt : opt.label || opt.value
												),
												isLink: element.settings?.isLink,
												linkTarget: element.settings?.linkTarget,
												linkUrl: element.settings?.linkUrl,
											}}
										/>
									</div>
								);
							})}
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Form Settings</CardTitle>
							<CardDescription>Configuration and messages</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid gap-6">
								<div className="grid grid-cols-3 gap-4">
									{/* Submit Button Setting */}
									<div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/40 transition-colors">
										<div className="bg-primary/10 p-2 rounded-full">
											<Button variant="ghost" className="h-8 w-8 p-0" disabled>
												<Send className="h-4 w-4 text-primary" />
											</Button>
										</div>
										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<label className="text-sm font-medium">
													Submit Button
												</label>
												<Badge variant="outline" className="text-xs">
													Button Text
												</Badge>
											</div>
											<p className="text-sm text-muted-foreground">
												{form.settings.submitButtonText}
											</p>
										</div>
									</div>

									{/* Success Message Setting */}
									<div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/40 transition-colors">
										<div className="bg-green-100 dark:bg-green-900/20 p-2 rounded-full">
											<Button variant="ghost" className="h-8 w-8 p-0" disabled>
												<CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
											</Button>
										</div>
										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<label className="text-sm font-medium">
													Success Message
												</label>
												<Badge variant="outline" className="text-xs">
													Confirmation
												</Badge>
											</div>
											<p className="text-sm text-muted-foreground">
												{form.settings.successMessage}
											</p>
										</div>
									</div>

									{/* Form Description Setting */}
									{form.settings.description && (
										<div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/40 transition-colors">
											<div className="bg-blue-100 dark:bg-blue-900/20 p-2 rounded-full">
												<Button
													variant="ghost"
													className="h-8 w-8 p-0"
													disabled
												>
													<svg
														xmlns="http://www.w3.org/2000/svg"
														width="16"
														height="16"
														viewBox="0 0 24 24"
														fill="none"
														stroke="currentColor"
														strokeWidth="2"
														strokeLinecap="round"
														strokeLinejoin="round"
														className="h-4 w-4 text-blue-600 dark:text-blue-400"
													>
														<path d="M14 3v4a1 1 0 0 0 1 1h4" />
														<path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
														<path d="M9 9h1" />
														<path d="M9 13h6" />
														<path d="M9 17h6" />
													</svg>
												</Button>
											</div>
											<div className="space-y-1">
												<div className="flex items-center gap-2">
													<label className="text-sm font-medium">
														Form Description
													</label>
													<Badge variant="outline" className="text-xs">
														Text
													</Badge>
												</div>
												<p className="text-sm text-muted-foreground">
													{form.settings.description}
												</p>
											</div>
										</div>
									)}

									{/* Compliance Message Setting */}
									<div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/40 transition-colors">
										<div className="bg-blue-100 dark:bg-blue-900/20 p-2 rounded-full">
											<Button variant="ghost" className="h-8 w-8 p-0" disabled>
												<ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
											</Button>
										</div>
										<div className="space-y-1">
											<div className="flex items-center gap-2">
												<label className="text-sm font-medium">
													Compliance Message
												</label>
												<Badge variant="outline" className="text-xs">
													Legal
												</Badge>
											</div>
											<p className="text-sm text-muted-foreground">
												{form.settings.complianceMessage}
											</p>
										</div>
									</div>

									{/* Redirect URL Setting - Only show if exists */}
									{form.settings.redirectUrl && (
										<div className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/40 transition-colors">
											<div className="bg-purple-100 dark:bg-purple-900/20 p-2 rounded-full">
												<Button
													variant="ghost"
													className="h-8 w-8 p-0"
													disabled
												>
													<ExternalLink className="h-4 w-4 text-purple-600 dark:text-purple-400" />
												</Button>
											</div>
											<div className="space-y-1">
												<div className="flex items-center gap-2">
													<label className="text-sm font-medium">
														Redirect URL
													</label>
													<Badge variant="outline" className="text-xs">
														Navigation
													</Badge>
												</div>
												<a
													href={form.settings.redirectUrl}
													target="_blank"
													rel="noopener noreferrer"
													className="text-sm text-primary hover:underline inline-flex items-center gap-1"
												>
													{form.settings.redirectUrl}
													<ExternalLink className="h-3 w-3" />
												</a>
											</div>
										</div>
									)}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Sidebar */}
				<div className="lg:col-span-1 space-y-6">
					<Card>
						<CardHeader>
							<CardTitle>Theme</CardTitle>
							<CardDescription>Form appearance</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="flex flex-col gap-2">
									<label className="text-sm font-medium">Primary Color</label>
									<div className="flex items-center gap-2">
										<div
											className="w-8 h-8 rounded-md border"
											style={{ backgroundColor: form.theme.primary }}
										/>
										<code className="text-sm bg-muted px-2 py-1 rounded">
											{form.theme.primary}
										</code>
									</div>
								</div>
								<div className="flex flex-col gap-2">
									<label className="text-sm font-medium">Secondary Color</label>
									<div className="flex items-center gap-2">
										<div
											className="w-8 h-8 rounded-md border"
											style={{ backgroundColor: form.theme.secondary }}
										/>
										<code className="text-sm bg-muted px-2 py-1 rounded">
											{form.theme.secondary}
										</code>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Integration</CardTitle>
							<CardDescription>Add this form to your website</CardDescription>
						</CardHeader>
						<CardContent>
							<Tabs
								defaultValue="embed"
								className="w-full"
								onValueChange={setActiveCodeTab}
							>
								{form.settings.popup?.enabled ? (
									<TabsList className="grid grid-cols-2 w-full mb-4">
										<TabsTrigger
											value="embed"
											className="flex items-center gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												className="lucide lucide-code"
											>
												<polyline points="16 18 22 12 16 6"></polyline>
												<polyline points="8 6 2 12 8 18"></polyline>
											</svg>
											Embed Form
										</TabsTrigger>
										<TabsTrigger
											value="popup"
											className="flex items-center gap-2"
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												className="lucide lucide-maximize-2"
											>
												<polyline points="15 3 21 3 21 9"></polyline>
												<polyline points="9 21 3 21 3 15"></polyline>
												<line x1="21" y1="3" x2="14" y2="10"></line>
												<line x1="3" y1="21" x2="10" y2="14"></line>
											</svg>
											Popup Form
										</TabsTrigger>
									</TabsList>
								) : (
									<div className="mb-4">
										{/* No heading needed here as the content already has one */}
									</div>
								)}

								<TabsContent value="embed">
									<div className="space-y-4">
										<div className="bg-muted p-3 rounded-lg max-h-[200px] overflow-y-auto">
											<code className="text-xs break-all">
												{formData.data.embedCode}
											</code>
										</div>

										<div className="flex items-start gap-4 flex-col">
											<div className="text-xs text-muted-foreground">
												Paste this code where you want the form to appear
											</div>
											<Button
												variant="outline"
												size="sm"
												onClick={handleCopyEmbed}
												className="h-8 gap-2"
											>
												{copied && activeCodeTab === "embed" ? (
													<>
														<Check className="h-4 w-4" />
														Copied!
													</>
												) : (
													<>
														<Copy className="h-4 w-4" />
														Copy Code
													</>
												)}
											</Button>
										</div>

										<div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-start gap-3">
											<svg
												xmlns="http://www.w3.org/2000/svg"
												width="18"
												height="18"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
												className="text-blue-500 mt-0.5"
											>
												<circle cx="12" cy="12" r="10"></circle>
												<path d="M12 16v-4"></path>
												<path d="M12 8h.01"></path>
											</svg>
											<div className="text-xs text-blue-700 dark:text-blue-300">
												<p>
													This code creates an embedded form that will appear
													directly on your page.
												</p>
												<p className="mt-1">
													Simply paste this code into your HTML where you want
													the form to appear.
												</p>
											</div>
										</div>
									</div>
								</TabsContent>

								{form.settings.popup?.enabled && (
									<TabsContent value="popup">
										<div className="space-y-4">
											<div className="bg-muted p-3 rounded-lg max-h-[200px] overflow-y-auto">
												<code className="text-xs break-all">
													{formData.data.popupCode}
												</code>
											</div>

											<div className="flex items-start gap-4 flex-col">
												<div className="text-xs text-muted-foreground">
													{form.settings.popup?.enabled ? (
														<span className="flex items-center gap-1">
															<span className="w-2 h-2 rounded-full bg-green-500"></span>
															Popup shows after {form.settings.popup.delay}{" "}
															seconds
														</span>
													) : (
														<span className="flex items-center gap-1">
															<span className="w-2 h-2 rounded-full bg-yellow-500"></span>
															Popup disabled in form settings
														</span>
													)}
												</div>
												<Button
													variant="outline"
													size="sm"
													onClick={handleCopyPopup}
													className="h-8 gap-2"
												>
													{copied && activeCodeTab === "popup" ? (
														<>
															<Check className="h-4 w-4" />
															Copied!
														</>
													) : (
														<>
															<Copy className="h-4 w-4" />
															Copy Code
														</>
													)}
												</Button>
											</div>

											<div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-3 flex items-start gap-3">
												<svg
													xmlns="http://www.w3.org/2000/svg"
													width="18"
													height="18"
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2"
													strokeLinecap="round"
													strokeLinejoin="round"
													className="text-amber-500 mt-0.5"
												>
													<circle cx="12" cy="12" r="10"></circle>
													<path d="M12 16v-4"></path>
													<path d="M12 8h.01"></path>
												</svg>
												<div className="text-xs text-amber-700 dark:text-amber-300">
													<p>
														This code creates a popup that appears after{" "}
														{form.settings.popup?.delay || 3} seconds.
													</p>
													<p className="mt-1">
														Add this script to your page's{" "}
														<code className="bg-amber-100 dark:bg-amber-900 px-1 rounded">
															&lt;head&gt;
														</code>{" "}
														section for best results.
													</p>
												</div>
											</div>
										</div>
									</TabsContent>
								)}
							</Tabs>
						</CardContent>
					</Card>
				</div>
			</div>

			<AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Are you sure you want to delete this form?
						</AlertDialogTitle>
						<AlertDialogDescription>
							This action cannot be undone. This will permanently delete:
							<ul className="list-disc list-inside mt-2 space-y-1">
								<li>The form configuration and all its elements</li>
								<li>All form submissions and response data</li>
								<li>Form analytics and tracking data</li>
								<li>Any embedded instances of this form will stop working</li>
							</ul>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								deleteForm({
									params: {},
									body: {},
								});
							}}
							disabled={isDeleting}
						>
							{isDeleting ? "Deleting..." : "Delete Form"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
