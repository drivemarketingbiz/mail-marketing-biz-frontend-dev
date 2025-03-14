"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { Loader2 } from "lucide-react";

export default function ShortUrlRedirect() {
	const params = useParams();
	const router = useRouter();
	const hash = params.hash as string;

	const { data, isLoading, error } = useApiQuery<Response<string>>(
		["short-url", hash],
		`/s/${hash}`
	);

	useEffect(() => {
		if (data?.data) {
			window.location.href = data.data;
		}
	}, [data, router]);

	if (error) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen">
				<h1 className="text-2xl font-bold mb-4">Link Not Found</h1>
				<p className="text-gray-600 mb-8">
					The link you're trying to access is invalid or has expired.
				</p>
				<button
					onClick={() => router.push("/")}
					className="px-4 py-2 bg-primary text-white rounded-md"
				>
					Go to Homepage
				</button>
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center justify-center min-h-screen">
			<Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
			<p className="text-gray-600">Redirecting you...</p>
		</div>
	);
}
