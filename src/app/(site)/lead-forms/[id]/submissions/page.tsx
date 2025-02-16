"use client";

import { useParams } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import PageHeader from "@/components/pageheader";
import { FormSubmissionsList } from "./_components/formSubmissionsList";
import { Submission } from "../../../conversations/types";

export default function FormSubmissionsPage() {
	const params = useParams();
	const formId = params.id as string;

	const { data: submissions, isFetching } = useApiQuery<Response<Submission[]>>(
		["form-submissions", formId],
		`/forms/${formId}/submissions`
	);

	return (
		<div className="w-full space-y-6">
			<PageHeader
				title="Form Submissions"
				description="View all submissions for this form"
				backButton
			/>
			<FormSubmissionsList
				submissions={submissions?.data ?? []}
				isLoading={isFetching}
			/>
		</div>
	);
}
