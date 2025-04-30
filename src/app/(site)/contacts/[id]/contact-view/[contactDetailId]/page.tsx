"use client";

import { useParams, useRouter } from "next/navigation";
import PageHeader from "@/components/pageheader";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Contact, ContactNote } from "@/interfaces/job";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Mail,
	Phone,
	Linkedin,
	MapPin,
	Building,
	User,
	FileText,
	Check,
	X,
	Save,
	Edit,
	Tag,
	Plus,
	Trash2,
	MessageSquare,
	Send,
	Clock,
} from "lucide-react";
import Link from "next/link";
import { ContactSource } from "@/types";
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { StatusDropdown } from "../../../_components/status-dropdown";
import { ContactStatus } from "@/interfaces/contact";
import { format, formatDistanceToNow } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ContactView() {
	const params = useParams();
	const router = useRouter();
	const contactId = params.id as string;
	const contactDetailId = params.contactDetailId as string;
	const [newNote, setNewNote] = useState<string>("");
	const [isAddingNote, setIsAddingNote] = useState(false);
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const {
		data: contactData,
		isLoading,
		refetch,
	} = useApiQuery<Response<Contact>>(
		["contact-detail", contactId, contactDetailId],
		`/contacts/${contactId}/contact/${contactDetailId}`
	);

	const {
		data: notesData,
		isLoading: isLoadingNotes,
		refetch: refetchNotes,
	} = useApiQuery<Response<ContactNote[]>>(
		["contact-notes", contactDetailId],
		`/contacts/contact/${contactDetailId}/notes`
	);

	const { mutate: addNote, isPending: isAddingNoteSubmit } = useApiMutation<
		Response<ContactNote>,
		{ content: string },
		{}
	>(() => `/contacts/contact/${contactDetailId}/notes`, "POST", {
		onSuccess: () => {
			toast({
				title: "Note added",
				description: "Your note has been added successfully.",
			});
			setNewNote("");
			setIsAddingNote(false);
			refetchNotes();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: deleteNote, isPending: isDeletingNote } = useApiMutation<
		Response<{}>,
		{},
		{ id: string }
	>((params) => `/contacts/notes/${params.id}`, "DELETE", {
		onSuccess: () => {
			toast({
				title: "Note deleted",
				description: "Your note has been deleted successfully.",
			});
			refetchNotes();
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const contact = contactData?.data;
	const notes = notesData?.data || [];

	const handleAddNote = () => {
		if (!newNote.trim()) return;
		addNote({ params: {}, body: { content: newNote } });
	};

	const handleDeleteNote = (noteId: string) => {
		deleteNote({ params: { id: noteId }, body: {} });
	};

	const handleStatusChange = (newStatus: ContactStatus | null) => {
		refetch();
	};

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
						<div className="flex items-center gap-4">
							<Badge variant={contact.isVerified ? "default" : "secondary"}>
								{contact.isVerified ? "Verified" : "Not Verified"}
							</Badge>
							<div className="flex items-center gap-2">
								<Tag className="h-4 w-4 text-muted-foreground" />
								<div className="w-[200px]">
									<StatusDropdown
										contactId={contactDetailId}
										currentStatus={(contact as any).status}
										onStatusChange={handleStatusChange}
									/>
								</div>
							</div>
						</div>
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

					{/* Notes Section */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<div>
									<CardTitle className="text-lg flex items-center gap-2">
										<MessageSquare className="h-5 w-5" />
										Activity Feed
									</CardTitle>
									<CardDescription>
										Track conversations and notes for this contact
									</CardDescription>
								</div>
							</div>
						</CardHeader>
						<CardContent className="pt-0">
							<div className="bg-muted/30 rounded-lg border p-4 mb-4 space-y-2">
								<Textarea
									value={newNote}
									onChange={(e) => setNewNote(e.target.value)}
									placeholder="Add a note about this contact..."
								/>
								<div className="flex justify-end">
									<Button
										size="sm"
										onClick={handleAddNote}
										disabled={isAddingNoteSubmit || !newNote.trim()}
										className="px-3"
									>
										{isAddingNoteSubmit ? "Posting..." : "Post Note"}
										<Send className="ml-2 h-4 w-4" />
									</Button>
								</div>
							</div>

							{isLoadingNotes ? (
								<div className="w-full flex justify-center py-6">
									<div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
								</div>
							) : notes.length > 0 ? (
								<div className="space-y-6 max-h-[500px] overflow-y-auto pr-2">
									{notes.map((note) => (
										<div key={note.id} className="relative">
											<div className="flex gap-3">
												<Avatar className="h-9 w-9">
													<AvatarFallback className="bg-primary/10 text-primary">
														{getInitials(note.createdBy.name)}
													</AvatarFallback>
												</Avatar>
												<div className="flex-1 space-y-1">
													<div className="flex flex-wrap justify-between gap-2">
														<div>
															<span className="font-medium text-sm">
																{note.createdBy.name}
															</span>
															<span className="text-xs text-muted-foreground ml-2">
																<Clock className="h-3 w-3 inline mr-1" />
																{formatRelativeTime(new Date(note.createdAt))}
															</span>
														</div>
														<Button
															variant="ghost"
															size="icon"
															onClick={() => handleDeleteNote(note.id)}
															disabled={isDeletingNote}
															className="h-7 w-7 rounded-full hover:bg-destructive/10 hover:text-destructive -mt-1 -mr-1"
														>
															<Trash2 className="h-3.5 w-3.5" />
														</Button>
													</div>
													<div className="bg-muted/50 rounded-lg p-3">
														<p className="whitespace-pre-wrap text-sm">
															{note.content}
														</p>
													</div>
													<div className="text-xs text-muted-foreground mt-1">
														{format(
															new Date(note.createdAt),
															"MMM d, yyyy 'at' h:mm a"
														)}
													</div>
												</div>
											</div>
										</div>
									))}
								</div>
							) : (
								<div className="bg-muted/30 rounded-lg p-8 text-center">
									<MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
									<p className="text-muted-foreground">
										No notes yet. Add your first note to start tracking
										interactions with this contact.
									</p>
								</div>
							)}
						</CardContent>
					</Card>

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

// Helper function to get initials from name
function getInitials(name: string): string {
	if (!name) return "?";

	const parts = name.split(" ");
	if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
	return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// Helper function to format time in a relative way
function formatRelativeTime(date: Date): string {
	const now = new Date();
	const diff = now.getTime() - date.getTime();

	// Less than 24 hours ago, show "X hours ago" or "Just now"
	if (diff < 24 * 60 * 60 * 1000) {
		return formatDistanceToNow(date, { addSuffix: true });
	}

	// Otherwise show "Aug 18" format
	return format(date, "MMM d");
}
