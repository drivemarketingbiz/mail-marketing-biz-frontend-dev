"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function LegacyShortUrlRedirect() {
	const params = useParams();
	const router = useRouter();
	const hash = params.hash as string;

	useEffect(() => {
		// Redirect to the new format
		router.replace(`/s/${hash}`);
	}, [hash, router]);

	return (
		<div className="flex flex-col items-center justify-center min-h-screen">
			<Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
			<p className="text-gray-600">Redirecting you...</p>
		</div>
	);
}
