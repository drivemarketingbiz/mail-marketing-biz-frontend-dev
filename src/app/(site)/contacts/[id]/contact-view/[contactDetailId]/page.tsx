"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact } from "@/interfaces/job";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	ArrowLeft,
	Mail,
	Phone,
	Linkedin,
	MapPin,
	Building,
	User,
	FileText,
	Check,
	X,
} from "lucide-react";
import Link from "next/link";
import { ContactSource } from "@/types";

export default function ContactView() {
	const params = useParams();
	const router = useRouter();
	const contactId = params.id as string;
	const contactDetailId = params.contactDetailId as string;

	const { data: contactData, isLoading } = useApiQuery<Response<Contact>>(
		["contact-detail", contactId, contactDetailId],
		`/contacts/${contactId}/contact/${contactDetailId}`
	);

	const contact = contactData?.data;

	if (isLoading) {
		return (
			<div className="w-full h-full flex items-center justify-center">
				<div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
			</div>
		);
	}

	if (!contact) {
		return (
			<div className="w-full h-full flex flex-col items-center justify-center gap-4">
				<h2 className="text-2xl font-bold">Contact not found</h2>
				<Button onClick={() => router.back()}>Go Back</Button>
			</div>
		);
	}

	const isFormSubmission = contact.source === ContactSource.FORM_SUBMISSION;

	const renderMetadataValue = (value: any) => {
		if (value === null || value === undefined) {
			return <p className="text-sm text-muted-foreground">Not provided</p>;
		}

		if (typeof value === "boolean") {
			return value ? (
				<div className="flex items-center">
					<Check className="h-4 w-4 text-green-500 mr-1" />
					<span className="text-sm text-muted-foreground">Yes</span>
				</div>
			) : (
				<div className="flex items-center">
					<X className="h-4 w-4 text-red-500 mr-1" />
					<span className="text-sm text-muted-foreground">No</span>
				</div>
			);
		}

		if (typeof value === "object") {
			return (
				<p className="text-sm text-muted-foreground break-all">
					{JSON.stringify(value)}
				</p>
			);
		}

		return (
			<p className="text-sm text-muted-foreground break-all">
				{value.toString()}
			</p>
		);
	};

	return (
		<div className="w-full h-full flex flex-col gap-6">
			<PageHeader title="Contact Details" backButton />

			<Card className="w-full">
				<CardHeader>
					<div className="flex items-center justify-between">
						<div>
							<CardTitle className="text-2xl">
								{contact.name || "No Name"}
							</CardTitle>
							<CardDescription>Contact ID: {contactDetailId}</CardDescription>
						</div>
						<Badge variant={contact.isVerified ? "default" : "secondary"}>
							{contact.isVerified ? "Verified" : "Not Verified"}
						</Badge>
					</div>
				</CardHeader>
				<CardContent className="space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* Basic Information */}
						<Card>
							<CardHeader>
								<CardTitle className="text-lg">Basic Information</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="flex items-start gap-3">
									<Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
									<div>
										<p className="text-sm font-medium">Email</p>
										<p className="text-sm text-muted-foreground break-all">
											{contact.email || "Not available"}
										</p>
									</div>
								</div>

								<div className="flex items-start gap-3">
									<Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
									<div>
										<p className="text-sm font-medium">Phone Number</p>
										<p className="text-sm text-muted-foreground">
											{contact.phoneNumber || "Not available"}
										</p>
									</div>
								</div>

								<div className="flex items-start gap-3">
									<User className="h-5 w-5 text-muted-foreground mt-0.5" />
									<div>
										<p className="text-sm font-medium">Source</p>
										<p className="text-sm text-muted-foreground capitalize">
											{contact.source?.replace(/_/g, " ") || "Not available"}
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Form Submission Metadata or LinkedIn Information */}
						<Card>
							<CardHeader>
								<CardTitle className="text-lg">
									{isFormSubmission
										? "Form Submission Data"
										: "LinkedIn Information"}
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								{isFormSubmission && contact.metadata ? (
									<>
										{Object.entries(contact.metadata)
											.filter(
												([key, _]) =>
													!["email", "name", "phoneNumber"].includes(
														key.toLowerCase()
													)
											)
											.map(([key, value]) => (
												<div key={key} className="flex items-start gap-3">
													<FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
													<div>
														<p className="text-sm font-medium">{key}</p>
														{renderMetadataValue(value)}
													</div>
												</div>
											))}
										{Object.keys(contact.metadata).filter(
											(key) =>
												!["email", "name", "phoneNumber"].includes(
													key.toLowerCase()
												)
										).length === 0 && (
											<p className="text-sm text-muted-foreground">
												No additional form submission data available
											</p>
										)}
									</>
								) : contact.linkedinMetadata ? (
									<>
										<div className="flex items-start gap-3">
											<Building className="h-5 w-5 text-muted-foreground mt-0.5" />
											<div>
												<p className="text-sm font-medium">Company</p>
												<p className="text-sm text-muted-foreground">
													{contact.linkedinMetadata.company || "Not available"}
												</p>
											</div>
										</div>

										<div className="flex items-start gap-3">
											<User className="h-5 w-5 text-muted-foreground mt-0.5" />
											<div>
												<p className="text-sm font-medium">Position</p>
												<p className="text-sm text-muted-foreground">
													{contact.linkedinMetadata.position || "Not available"}
												</p>
											</div>
										</div>

										<div className="flex items-start gap-3">
											<MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
											<div>
												<p className="text-sm font-medium">Country</p>
												<p className="text-sm text-muted-foreground">
													{contact.linkedinMetadata.country || "Not available"}
												</p>
											</div>
										</div>

										<div className="flex items-start gap-3">
											<Linkedin className="h-5 w-5 text-muted-foreground mt-0.5" />
											<div>
												<p className="text-sm font-medium">LinkedIn URL</p>
												{contact.linkedinMetadata.linkedin ? (
													<a
														href={contact.linkedinMetadata.linkedin}
														target="_blank"
														rel="noopener noreferrer"
														className="text-sm text-blue-500 hover:underline break-all"
													>
														{contact.linkedinMetadata.linkedin}
													</a>
												) : (
													<p className="text-sm text-muted-foreground">
														Not available
													</p>
												)}
											</div>
										</div>
									</>
								) : (
									<p className="text-sm text-muted-foreground">
										{isFormSubmission
											? "No form submission data available"
											: "No LinkedIn information available"}
									</p>
								)}
							</CardContent>
						</Card>
					</div>

					<div className="flex justify-end gap-2 pt-4">
						<Button variant="outline" onClick={() => router.back()}>
							Back to List
						</Button>
						<Link href={`/contacts/${contactId}`}>
							<Button>View Contact List</Button>
						</Link>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
