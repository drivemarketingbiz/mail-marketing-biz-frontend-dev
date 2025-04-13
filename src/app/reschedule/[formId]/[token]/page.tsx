"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { BookingCalendar } from "@/components/booking-calendar";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Calendar, CheckCircle } from "lucide-react";

interface FormData {
	name: string;
	elements: Array<{
		id: string;
		type: string;
		label: string;
		calendarConfig?: {
			duration: number;
			description: string;
			availableDays: number[];
			availableHours: {
				start: string;
				end: string;
			};
		};
	}>;
}

interface SubmissionData {
	id: string;
	formId: string;
	data: {
		fields: Record<string, { type: string; value: any }>;
		rescheduleToken: string;
		calendarFieldId: string;
	};
	submittedAt: string;
}

export default function ReschedulePage() {
	const params = useParams();
	const { formId, token } = params as { formId: string; token: string };
	const { toast } = useToast();

	const [selectedDateTime, setSelectedDateTime] = useState<Date | null>(null);
	const [originalDateTime, setOriginalDateTime] = useState<Date | null>(null);
	const [calendarElement, setCalendarElement] = useState<any>(null);
	const [submissionId, setSubmissionId] = useState<string | null>(null);
	const [calendarFieldId, setCalendarFieldId] = useState<string | null>(null);
	const [isRescheduled, setIsRescheduled] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);

	// Fetch form and submission data
	const {
		data: formData,
		isLoading: isLoadingForm,
		error: formError,
	} = useApiQuery<Response<FormData>>(
		["form-reschedule", formId],
		`/api/public/forms/${formId}`
	);

	const {
		data: submissionData,
		isLoading: isLoadingSubmission,
		error: submissionError,
	} = useApiQuery<Response<SubmissionData>>(
		["submission-reschedule", token],
		`/api/public/forms/reschedule/${token}`
	);

	// Update mutation for rescheduling
	const { mutateAsync: rescheduleAppointment } = useApiMutation<
		Response<any>,
		{ submissionId: string; calendarFieldId: string; newDateTime: string },
		unknown
	>("/api/public/forms/reschedule", "POST", {
		onError: (error) => {
			console.error("Failed to reschedule appointment:", error);
		},
	});

	useEffect(() => {
		if (formData?.data && submissionData?.data) {
			// Find the calendar element from the form elements
			const calElement = formData.data.elements.find(
				(el) => el.type === "calendar"
			);

			if (calElement) {
				setCalendarElement(calElement);
			}

			// Extract the calendar field ID and original date time from the submission
			const submission = submissionData.data;
			setSubmissionId(submission.id);

			if (submission.data.calendarFieldId) {
				setCalendarFieldId(submission.data.calendarFieldId);

				// Find the original appointment time
				const calendarField = Object.entries(submission.data.fields).find(
					([fieldId, field]) => fieldId === submission.data.calendarFieldId
				);

				if (calendarField) {
					const [_, fieldData] = calendarField;
					setOriginalDateTime(new Date(fieldData.value));
				}
			}
		}
	}, [formData, submissionData]);

	const handleReschedule = async () => {
		if (!selectedDateTime || !submissionId || !calendarFieldId) {
			toast({
				title: "Error",
				description: "Please select a new date and time for your appointment.",
				variant: "destructive",
			});
			return;
		}

		setIsSubmitting(true);

		try {
			await rescheduleAppointment({
				params: {},
				body: {
					submissionId,
					calendarFieldId,
					newDateTime: selectedDateTime.toISOString(),
				},
			});

			setIsRescheduled(true);
			toast({
				title: "Success",
				description: "Your appointment has been rescheduled successfully!",
			});
		} catch (error) {
			toast({
				title: "Error",
				description: "Failed to reschedule your appointment. Please try again.",
				variant: "destructive",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	// Handle loading and error states
	if (isLoadingForm || isLoadingSubmission) {
		return (
			<div className="container max-w-4xl mx-auto py-12 px-4">
				<Card className="p-6">
					<div className="flex flex-col items-center justify-center py-12">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
						<p className="mt-4 text-lg text-center">
							Loading your appointment details...
						</p>
					</div>
				</Card>
			</div>
		);
	}

	if (formError || submissionError || !formData || !submissionData) {
		return (
			<div className="container max-w-4xl mx-auto py-12 px-4">
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Error</AlertTitle>
					<AlertDescription>
						This reschedule link is invalid or has expired. Please contact the
						organizer for assistance.
					</AlertDescription>
				</Alert>
			</div>
		);
	}

	if (isRescheduled) {
		return (
			<div className="container max-w-4xl mx-auto py-12 px-4">
				<Card className="p-6">
					<div className="flex flex-col items-center justify-center py-12">
						<CheckCircle className="h-16 w-16 text-green-500" />
						<h1 className="text-2xl font-bold mt-6">
							Appointment Rescheduled!
						</h1>
						<p className="text-center mt-2 mb-6 text-gray-600">
							Your appointment has been successfully rescheduled.
						</p>
						{selectedDateTime && (
							<div className="flex flex-col items-center mt-4">
								<Calendar className="h-6 w-6 text-primary" />
								<p className="mt-2 text-lg font-medium">
									{format(selectedDateTime, "EEEE, MMMM d, yyyy")}
								</p>
								<p className="text-lg">{format(selectedDateTime, "h:mm a")}</p>
							</div>
						)}
					</div>
				</Card>
			</div>
		);
	}

	return (
		<div className="container max-w-4xl mx-auto py-12 px-4">
			<Card className="p-6">
				<h1 className="text-2xl font-bold mb-6">Reschedule Your Appointment</h1>

				{originalDateTime && (
					<div className="mb-6 bg-muted p-4 rounded-md">
						<h2 className="text-lg font-medium mb-2">Current Appointment:</h2>
						<p className="text-primary">
							{format(originalDateTime, "EEEE, MMMM d, yyyy 'at' h:mm a")}
						</p>
					</div>
				)}

				<div className="mb-6">
					<h2 className="text-lg font-medium mb-2">
						Select a New Date and Time:
					</h2>
					{calendarElement && (
						<BookingCalendar
							config={{
								duration: calendarElement.calendarConfig?.duration || 30,
								availableDays: calendarElement.calendarConfig
									?.availableDays || [1, 2, 3, 4, 5],
								availableHours: calendarElement.calendarConfig
									?.availableHours || {
									start: "09:00",
									end: "17:00",
								},
							}}
							onSelect={(date) => setSelectedDateTime(date)}
						/>
					)}
				</div>

				{selectedDateTime && (
					<div className="mb-6 p-4 border rounded-md">
						<h2 className="text-lg font-medium mb-2">New Appointment Time:</h2>
						<p className="text-primary">
							{format(selectedDateTime, "EEEE, MMMM d, yyyy 'at' h:mm a")}
						</p>
					</div>
				)}

				<div className="flex justify-end mt-6">
					<Button
						disabled={!selectedDateTime || isSubmitting}
						onClick={handleReschedule}
					>
						{isSubmitting ? "Rescheduling..." : "Confirm Reschedule"}
					</Button>
				</div>
			</Card>
		</div>
	);
}
