"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useApiQuery } from "@/hooks/useApi";
import { setCookie } from "cookies-next";
import { Response } from "@/interfaces/response";
import { Loader2 } from "lucide-react";

export default function SsoCallback() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const showErrorToast = useErrorToast();

	const token = searchParams.get("token") || "";
	const redirect = searchParams.get("redirect") || "/conversations";

	const {
		data: tokenData,
		isError,
		error,
		isLoading,
	} = useApiQuery<Response<{ access_token: string }>>(
		["token", token],
		`/auth/verify-token?token=${token}`,
		{
			enabled: !!token,
		}
	);

	useEffect(() => {
		if (tokenData) {
			setCookie("authToken", tokenData.data.access_token);
			router.push(redirect);
		} else if (isError) {
			showErrorToast(error);
		}
	}, [tokenData, redirect, router, showErrorToast, error]);

	if (!token) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen">
				<h1 className="text-2xl font-bold mb-4">Invalid Link</h1>
				<p className="text-gray-600 mb-8">
					The link you're trying to access is invalid or missing parameters.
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

	if (isLoading) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen">
				<Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
				<p className="text-gray-600">Authenticating...</p>
			</div>
		);
	}

	if (isError) {
		return (
			<div className="flex flex-col items-center justify-center min-h-screen">
				<h1 className="text-2xl font-bold mb-4">Authentication Failed</h1>
				<p className="text-gray-600 mb-8">
					{(error && (error as any)?.response?.data?.meta?.errors?.[0]) ||
						"Unable to authenticate. The link may have expired."}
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
