"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, CheckCircle, XCircle, UserPlus } from "lucide-react";
import { useApiMutation } from "@/hooks/useApi";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import Image from "next/image";
import Link from "next/link";

export default function AcceptInvitePage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get("token");
	const { toast } = useToast();
	const showErrorToast = useErrorToast();
	const [status, setStatus] = useState<"loading" | "success" | "error">(
		"loading"
	);
	const [errorMessage, setErrorMessage] = useState<string>("");
	const [teamName, setTeamName] = useState<string>("");

	const { mutate: acceptInvitation } = useApiMutation<
		Response<any>,
		null,
		{ token: string }
	>(
		(params: { token: string }) =>
			`/teams/invitations/accept?token=${params.token}`,
		"POST",
		{
			onSuccess: (response) => {
				setStatus("success");
				if (response.data?.team?.name) {
					setTeamName(response.data.team.name);
				}
				toast({
					title: "Invitation accepted",
					description: "You have successfully joined the team.",
				});
				// Redirect to teams page after 3 seconds
				setTimeout(() => {
					router.push("/teams");
				}, 3000);
			},
			onError: (error: { message?: string }) => {
				setStatus("error");
				setErrorMessage(error.message || "Failed to accept invitation");
				showErrorToast(error);
			},
		}
	);

	useEffect(() => {
		if (token) {
			acceptInvitation({ params: { token }, body: null });
		} else {
			setStatus("error");
			setErrorMessage("Invalid invitation link. No token provided.");
		}
	}, [token, acceptInvitation]);

	return (
		<div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-muted/30 p-4">
			<div className="w-full max-w-md">
				<div className="text-center mb-8">
					<div className="flex justify-center mb-4">
						<Image
							src="/images/logo.png"
							alt="Mail Marketing Biz Logo"
							width={180}
							height={40}
							className="h-10 w-auto"
						/>
					</div>
					<h1 className="text-2xl font-bold tracking-tight">Team Invitation</h1>
					<p className="text-muted-foreground mt-1">
						{status === "loading" && "Processing your invitation..."}
						{status === "success" &&
							`You've been added to ${teamName || "the team"}!`}
						{status === "error" && "There was a problem with your invitation."}
					</p>
				</div>

				<Card className="border-2 shadow-lg">
					<CardContent className="pt-6 flex flex-col items-center">
						<div className="rounded-full p-4 mb-4 bg-primary/10">
							{status === "loading" && (
								<Loader2 className="h-12 w-12 animate-spin text-primary" />
							)}
							{status === "success" && (
								<UserPlus className="h-12 w-12 text-primary" />
							)}
							{status === "error" && (
								<XCircle className="h-12 w-12 text-destructive" />
							)}
						</div>

						<div className="text-center space-y-2">
							<h3 className="text-xl font-semibold">
								{status === "loading" && "Joining team..."}
								{status === "success" && "Welcome to the team!"}
								{status === "error" && "Invitation Error"}
							</h3>

							<p className="text-muted-foreground text-sm">
								{status === "loading" &&
									"Please wait while we process your invitation."}
								{status === "success" &&
									"You now have access to team resources and can collaborate with other members."}
								{status === "error" && errorMessage}
							</p>

							{status === "success" && (
								<div className="flex items-center justify-center mt-4 space-x-1">
									<div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
									<div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150"></div>
									<div className="w-2 h-2 rounded-full bg-primary animate-pulse delay-300"></div>
									<span className="ml-2 text-sm text-muted-foreground">
										Redirecting to dashboard...
									</span>
								</div>
							)}
						</div>
					</CardContent>

					<CardFooter className="pb-6 pt-2 flex flex-col gap-2">
						{status === "success" && (
							<Button onClick={() => router.push("/teams")} className="w-full">
								Go to Dashboard Now
							</Button>
						)}

						{status === "error" && (
							<div className="space-y-2 w-full">
								<Button
									onClick={() => router.push("/teams")}
									className="w-full"
									variant="outline"
								>
									Go to Dashboard
								</Button>

								<Button
									onClick={() => window.location.reload()}
									className="w-full"
								>
									Try Again
								</Button>
							</div>
						)}

						<div className="text-center mt-4">
							<Link
								href="/"
								className="text-xs text-muted-foreground hover:text-primary transition-colors"
							>
								Return to Home Page
							</Link>
						</div>
					</CardFooter>
				</Card>
			</div>
		</div>
	);
}
