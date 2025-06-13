"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import {
	ArrowRight,
	Copy,
	ExternalLink,
	Eye,
	Check,
	Code2,
	FileText,
	Loader2,
} from "lucide-react";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import { ContactList } from "@/interfaces/job";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";

interface CompleteStepProps {
	onStepChange?: (step: string) => void;
}

interface DefaultFormData {
	name: string;
	elements: any[];
	theme: {
		primary: string;
		secondary: string;
	};
	settings: {
		submitButtonText: string;
		successMessage: string;
		redirectUrl: string;
		showTitle: boolean;
		description: string;
	};
	contactListId?: string;
}

interface ExistingForm {
	id: string;
	name: string;
	status: string;
	totalSubmissions: number;
	conversionRate: number;
	createdAt: string;
	updatedAt: string;
}

let isFormCreationInProgress = false;

const CompleteStep: React.FC<CompleteStepProps> = ({ onStepChange }) => {
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [embedCode, setEmbedCode] = useState("");
	const [formId, setFormId] = useState("");
	const [copied, setCopied] = useState(false);
	const [formCreated, setFormCreated] = useState(false);

	const [redirectPath, setRedirectPath] = useState<string | null>(null);

	const {
		mutate: completeSimpleOnboarding,
		isPending: isCompletingOnboarding,
	} = useApiMutation<Response<any>, {}, {}>(
		() => "/onboarding/simple-complete",
		"POST",
		{
			onSuccess: () => {
				if (redirectPath) {
					router.push(redirectPath);
				} else {
					router.push("/conversations");
				}
			},
			onError: (error) => {
				setRedirectPath(null); // Reset redirect path on error
				toast({
					variant: "destructive",
					title: "Error completing setup",
					description:
						error.response?.data?.meta?.errors?.[0] || "An error occurred",
				});
			},
		}
	);

	const { mutate: fetchForms } = useApiMutation("/forms", "GET", {
		onSuccess: (response: Response<ExistingForm[]>) => {
			if (response.data && response.data.length > 0) {
				const firstForm = response.data[0];
				fetchFormDetails({ params: { id: firstForm.id }, body: {} });
			} else {
				createContactList({
					params: {},
					body: {
						name: "Leads",
						description: "Default leads list for form submissions",
						type: "manual",
					},
				});
			}
		},
		onError: (error) => {
			isFormCreationInProgress = false;
			showErrorToast(error);
		},
	});

	const { mutate: fetchFormDetails } = useApiMutation(
		(params: { id: string }) => `/forms/${params.id}`,
		"GET",
		{
			onSuccess: (response: {
				data: {
					embedCode: string;
					form: any;
				};
			}) => {
				setEmbedCode(response.data.embedCode);
				setFormId(response.data.form.id);
				setFormCreated(true);
				isFormCreationInProgress = false;
				toast({
					title: "Form loaded!",
					description: "Your existing lead capture form is ready to use.",
				});
			},
			onError: (error) => {
				isFormCreationInProgress = false;
				showErrorToast(error);
			},
		}
	);

	const { mutate: createContactList } = useApiMutation("/contacts", "POST", {
		onSuccess: (response: Response<ContactList>) => {
			createDefaultForm(response.data.id);
		},
		onError: (error) => {
			isFormCreationInProgress = false;
			showErrorToast(error);
		},
	});

	const { mutate: createForm } = useApiMutation("/forms", "POST", {
		onSuccess: (response: {
			data: {
				embedCode: string;
				form: any;
			};
		}) => {
			setEmbedCode(response.data.embedCode);
			setFormId(response.data.form.id);
			setFormCreated(true);
			isFormCreationInProgress = false;
			toast({
				title: "Lead form created!",
				description: "Your lead capture form is ready to use.",
			});
		},
		onError: (error) => {
			isFormCreationInProgress = false;
			showErrorToast(error);
		},
	});

	useState(() => {
		if (!isFormCreationInProgress && !formCreated) {
			isFormCreationInProgress = true;
			setTimeout(() => {
				fetchForms({ params: {}, body: {} });
			}, 0);
		}
	});

	const createDefaultForm = (contactListId: string) => {
		const defaultElements = [
			{
				id: crypto.randomUUID(),
				type: "text",
				label: "Full Name",
				required: true,
				placeholder: "Enter your full name",
			},
			{
				id: crypto.randomUUID(),
				type: "email",
				label: "Email Address",
				required: true,
				placeholder: "your@email.com",
			},
			{
				id: crypto.randomUUID(),
				type: "phone",
				label: "Phone Number",
				required: true,
				placeholder: "(555) 000-0000",
			},
		];

		const formData: DefaultFormData = {
			name: "Lead Capture Form",
			elements: defaultElements.map((element, index) => ({
				...element,
				order: index,
				stepNumber: Math.floor(index / 2) + 1,
			})),
			theme: {
				primary: "#3B82F6",
				secondary: "#60A5FA",
			},
			settings: {
				submitButtonText: "Submit",
				successMessage:
					"Thank you for your submission! We'll be in touch soon.",
				redirectUrl: "",
				showTitle: true,
				description: "Get in touch with us",
			},
			contactListId,
		};

		createForm({ params: {}, body: formData });
	};

	const handleCopyEmbed = () => {
		if (embedCode) {
			navigator.clipboard.writeText(embedCode);
			setCopied(true);
			toast({
				title: "Copied!",
				description: "Embed code copied to clipboard",
			});
			setTimeout(() => setCopied(false), 2000);
		}
	};

	const handleViewForm = () => {
		setRedirectPath(`/lead-forms/${formId}`);
		completeSimpleOnboarding({
			params: {},
			body: {},
		});
	};

	const handleEditForm = () => {
		setRedirectPath(`/lead-forms/${formId}/edit`);
		completeSimpleOnboarding({
			params: {},
			body: {},
		});
	};

	const handleGoToDashboard = () => {
		setRedirectPath(null); // Use default redirect to conversations
		completeSimpleOnboarding({
			params: {},
			body: {},
		});
	};

	if (!formCreated) {
		return (
			<div className="max-w-5xl mx-auto space-y-6">
				<div className="text-center space-y-4">
					<div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
						<Loader2 className="w-8 h-8 text-primary animate-spin" />
					</div>
					<h1 className="text-3xl font-bold text-foreground">
						Setting Up Your Lead Form
					</h1>
					<p className="text-lg text-muted-foreground">
						Checking for existing forms or creating a new one...
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Skeleton className="w-5 h-5 rounded" />
								<Skeleton className="h-6 w-32" />
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="bg-white p-6 rounded-lg border-2 border-dashed border-gray-200 space-y-4">
								<div className="text-center">
									<Skeleton className="h-7 w-48 mx-auto mb-2" />
								</div>

								<div className="space-y-4">
									<div>
										<Skeleton className="h-4 w-24 mb-1" />
										<Skeleton className="w-full h-10 rounded-md" />
									</div>

									<div>
										<Skeleton className="h-4 w-32 mb-1" />
										<Skeleton className="w-full h-10 rounded-md" />
									</div>

									<div>
										<Skeleton className="h-4 w-28 mb-1" />
										<Skeleton className="w-full h-10 rounded-md" />
									</div>

									<Skeleton className="w-full h-10 rounded-md" />
								</div>
							</div>

							<div className="flex gap-2 mt-4">
								<Skeleton className="flex-1 h-8 rounded-md" />
								<Skeleton className="flex-1 h-8 rounded-md" />
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Skeleton className="w-5 h-5 rounded" />
								<Skeleton className="h-6 w-28" />
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="flex space-x-1 rounded-lg bg-muted p-1">
									<Skeleton className="flex-1 h-8 rounded-md" />
									<Skeleton className="flex-1 h-8 rounded-md" />
								</div>

								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<Skeleton className="h-4 w-32" />
										<Skeleton className="h-8 w-16 rounded-md" />
									</div>
									<Skeleton className="w-full h-48 rounded-lg" />
									<Skeleton className="h-3 w-3/4" />
								</div>

								<div className="p-4 bg-green-50 border border-green-200 rounded-lg">
									<div className="flex items-start gap-3">
										<Skeleton className="w-5 h-5 rounded-full mt-0.5" />
										<div className="space-y-1 flex-1">
											<Skeleton className="h-4 w-40" />
											<Skeleton className="h-3 w-full" />
										</div>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				<div className="flex justify-center pt-6">
					<Skeleton className="h-12 w-48 rounded-md" />
				</div>
			</div>
		);
	}

	return (
		<div className="max-w-5xl mx-auto space-y-6">
			<div className="text-center space-y-4">
				<div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
					<FileText className="w-8 h-8 text-primary" />
				</div>
				<h1 className="text-3xl font-bold text-foreground">
					Your Lead Capture Form is Ready
				</h1>
				<p className="text-lg text-muted-foreground max-w-2xl mx-auto">
					Copy the embed code below to add this form to your website and start
					capturing leads instantly.
				</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Eye className="w-5 h-5" />
							Form Preview
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="bg-white p-6 rounded-lg border-2 border-dashed border-gray-200 space-y-4">
							<div className="text-center">
								<h3 className="text-xl font-semibold text-gray-900 mb-2">
									Get in touch with us
								</h3>
							</div>

							<div className="space-y-4">
								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Full Name *
									</label>
									<input
										type="text"
										placeholder="Enter your full name"
										className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
										disabled
									/>
								</div>

								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Email Address *
									</label>
									<input
										type="email"
										placeholder="your@email.com"
										className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
										disabled
									/>
								</div>

								<div>
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Phone Number *
									</label>
									<input
										type="tel"
										placeholder="(555) 000-0000"
										className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
										disabled
									/>
								</div>

								<button
									className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium"
									disabled
								>
									Submit
								</button>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Code2 className="w-5 h-5" />
							Embed Code
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<Label className="text-sm font-medium">HTML Embed Code</Label>
									<Button
										variant="outline"
										size="sm"
										onClick={handleCopyEmbed}
										className="gap-2"
									>
										{copied ? (
											<Check className="w-4 h-4" />
										) : (
											<Copy className="w-4 h-4" />
										)}
										{copied ? "Copied!" : "Copy"}
									</Button>
								</div>
								<div className="relative">
									<pre className="bg-gray-50 p-4 rounded-lg text-xs overflow-x-auto h-[150px] border font-mono whitespace-pre-wrap">
										{embedCode}
									</pre>
								</div>
								<div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
									<p className="text-xs text-blue-700 font-medium mb-1">
										How to use this code:
									</p>
									<ul className="text-xs text-blue-600 space-y-1">
										<li>• Copy the code above</li>
										<li>• Paste it into your website's HTML</li>
										<li>• The form will appear where you place the code</li>
										<li>
											• Submissions will automatically go to your "Leads" list
										</li>
									</ul>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			<div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
				<div className="flex gap-2">
					<Button
						variant="outline"
						size="lg"
						className="gap-2"
						onClick={handleViewForm}
						loading={isCompletingOnboarding}
						disabled={isCompletingOnboarding}
					>
						<Eye className="w-4 h-4" />
						View Form
					</Button>
					<Button
						variant="outline"
						size="lg"
						className="gap-2"
						onClick={handleEditForm}
						loading={isCompletingOnboarding}
						disabled={isCompletingOnboarding}
					>
						<ExternalLink className="w-4 h-4" />
						Edit Form
					</Button>
				</div>
				<Button
					onClick={handleGoToDashboard}
					loading={isCompletingOnboarding}
					size="lg"
					className="min-w-[200px] gap-2"
				>
					<ArrowRight className="w-4 h-4" />
					Continue to Dashboard
				</Button>
			</div>
		</div>
	);
};

export default CompleteStep;
