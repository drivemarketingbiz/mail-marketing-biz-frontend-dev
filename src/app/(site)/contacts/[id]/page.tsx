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
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";

export default function ContactDetails() {
	const params = useParams();
	const router = useRouter();
	const contactId = params.id as string;
	const { toast } = useToast();

	const { data: contact, isFetching } = useApiQuery<Response<Contact>>(
		["contact", contactId],
		`/contacts/contact/${contactId}`
	);

	const copyToClipboard = (text: string, label: string) => {
		navigator.clipboard.writeText(text);
		toast({
			title: "Copied to clipboard",
			description: `${label} has been copied to your clipboard.`,
		});
	};

	if (isFetching) {
		return (
			<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
				<PageHeader title="Contact Details" />
				<div className="w-full h-full flex items-center justify-center">
					Loading...
				</div>
			</div>
		);
	}

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="w-full flex items-center justify-between">
				<Button variant="ghost" className="gap-2" onClick={() => router.back()}>
					<ArrowLeft className="h-4 w-4" />
					Back to Contacts
				</Button>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
				{/* Basic Information */}
				<Card>
					<CardHeader>
						<CardTitle>Basic Information</CardTitle>
						<CardDescription>Contact&apos;s primary details</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Name</p>
							<p className="font-medium">{contact?.data.name}</p>
						</div>
						<div className="space-y-1">
							<div className="flex items-center justify-between">
								<p className="text-sm text-muted-foreground">Email</p>
								<Button
									variant="ghost"
									size="sm"
									className="h-8 w-8 p-0"
									onClick={() =>
										copyToClipboard(contact?.data.email || "", "Email")
									}
								>
									<Copy className="h-4 w-4" />
								</Button>
							</div>
							<p className="font-medium">{contact?.data.email}</p>
						</div>
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">
								Verification Status
							</p>
							<Badge
								variant={contact?.data.isVerified ? "default" : "secondary"}
							>
								{contact?.data.isVerified ? "Verified" : "Not Verified"}
							</Badge>
						</div>
					</CardContent>
				</Card>

				{/* LinkedIn Information */}
				{contact?.data.linkedinMetadata && (
					<Card>
						<CardHeader>
							<CardTitle>LinkedIn Information</CardTitle>
							<CardDescription>
								Professional details from LinkedIn
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Position</p>
								<p className="font-medium">
									{contact.data.linkedinMetadata.position || "-"}
								</p>
							</div>
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Company</p>
								<p className="font-medium">
									{contact.data.linkedinMetadata.company || "-"}
								</p>
							</div>
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Country</p>
								<p className="font-medium">
									{contact.data.linkedinMetadata.country || "-"}
								</p>
							</div>
							<Separator />
							<div className="pt-2">
								{contact.data.linkedinMetadata.linkedin ? (
									<a
										href={contact.data.linkedinMetadata.linkedin}
										target="_blank"
										rel="noopener noreferrer"
										className="w-full"
									>
										<Button variant="outline" className="w-full gap-2">
											View LinkedIn Profile
											<ExternalLink className="h-4 w-4" />
										</Button>
									</a>
								) : (
									<Button variant="outline" disabled className="w-full">
										No LinkedIn Profile
									</Button>
								)}
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
}
