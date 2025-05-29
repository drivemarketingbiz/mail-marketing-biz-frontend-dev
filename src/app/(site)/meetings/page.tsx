"use client";

import { KPICard } from "@/components/KPICard";
import PageHeader from "@/components/pageheader";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Submission } from "../conversations/types";
import { CalendarDays, Clock, Users } from "lucide-react";
import { MeetingsList } from "./_components/meetingsList";
import { MeetingCalendarView } from "./_components/meetingCalendarView";
import { MeetingGridView } from "./_components/meetingGridView";
import {
	MeetingViewSwitcher,
	ViewType,
} from "./_components/meetingViewSwitcher";
import { useMemo, useState } from "react";

interface Meeting {
	id: string;
	formId: string;
	submittedAt: string;
	scheduledTime: string;
	contact: {
		name: string;
		email: string;
		phone: string;
	};
	allFields: Record<
		string,
		{ type: string; value: string | string[] | boolean | number }
	>;
}

interface MeetingStats {
	totalMeetings: number;
	upcomingMeetings: number;
	completedMeetings: number;
}

export default function MeetingsPage() {
	const [currentView, setCurrentView] = useState<ViewType>("list");

	// Fetch all form submissions
	const { data: submissions, isFetching: isFetchingSubmissions } = useApiQuery<
		Response<Submission[]>
	>(["all-form-submissions"], "/forms/submissions/all");

	// Filter submissions to get only those with calendar bookings
	const meetings = useMemo(() => {
		if (!submissions?.data) return [];

		return submissions.data
			.filter((submission) => {
				// Check if any field is a calendar booking
				return Object.entries(submission.data.fields).some(
					([_, field]) => field.type === "calendar"
				);
			})
			.map((submission) => {
				// Extract meeting details
				const calendarField = Object.entries(submission.data.fields).find(
					([_, field]) => field.type === "calendar"
				);

				// Get contact information
				const nameField = Object.entries(submission.data.fields).find(
					([_, field]) =>
						field.type === "text" && field.value.toString().includes(" ")
				);

				const emailField = Object.entries(submission.data.fields).find(
					([_, field]) => field.type === "email"
				);

				const phoneField = Object.entries(submission.data.fields).find(
					([_, field]) => field.type === "phone"
				);

				return {
					id: submission.id,
					formId: submission.formId,
					submittedAt: submission.submittedAt,
					scheduledTime: calendarField ? calendarField[1].value.toString() : "",
					contact: {
						name: nameField ? nameField[1].value.toString() : "Unknown",
						email: emailField ? emailField[1].value.toString() : "",
						phone: phoneField ? phoneField[1].value.toString() : "",
					},
					allFields: submission.data.fields,
				};
			})
			.sort(
				(a, b) =>
					new Date(a.scheduledTime).getTime() -
					new Date(b.scheduledTime).getTime()
			);
	}, [submissions]);

	const meetingStats: MeetingStats = useMemo(() => {
		if (!meetings.length) {
			return {
				totalMeetings: 0,
				upcomingMeetings: 0,
				completedMeetings: 0,
			};
		}

		const now = new Date();
		const upcomingMeetings = meetings.filter(
			(meeting) => new Date(meeting.scheduledTime) > now
		).length;

		return {
			totalMeetings: meetings.length,
			upcomingMeetings,
			completedMeetings: meetings.length - upcomingMeetings,
		};
	}, [meetings]);

	const KPIs = [
		{
			label: "Total Meetings",
			value: meetingStats.totalMeetings,
			change: null,
			icon: CalendarDays,
		},
		{
			label: "Upcoming Meetings",
			value: meetingStats.upcomingMeetings,
			change: null,
			icon: Clock,
		},
		{
			label: "Completed Meetings",
			value: meetingStats.completedMeetings,
			change: null,
			icon: Users,
		},
	];

	const renderMeetingView = () => {
		switch (currentView) {
			case "calendar":
				return (
					<MeetingCalendarView
						meetings={meetings as Meeting[]}
						isLoading={isFetchingSubmissions}
					/>
				);
			case "grid":
				return (
					<MeetingGridView
						meetings={meetings as Meeting[]}
						isLoading={isFetchingSubmissions}
					/>
				);
			case "list":
			default:
				return (
					<MeetingsList
						meetings={meetings as Meeting[]}
						isLoading={isFetchingSubmissions}
					/>
				);
		}
	};

	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<div className="w-full flex items-center justify-between">
				<PageHeader
					title="Meetings"
					description="View and manage your scheduled calls"
				/>
				<MeetingViewSwitcher
					currentView={currentView}
					onViewChange={setCurrentView}
				/>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-4 gap-4 w-full">
				{KPIs.map((kpi, index) => (
					<KPICard key={index} kpi={kpi} loading={isFetchingSubmissions} />
				))}
			</div>

			{renderMeetingView()}
		</div>
	);
}
