"use client";

import { Separator } from "@/components/ui/separator";
import PageHeader from "@/components/pageheader";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { TwilioCredentials } from "@/interfaces/twilio";
import A2PRegistrationForm from "../_components/a2pRegistration";
import { Button } from "@/components/ui/button";
import {
	ArrowLeft,
	Phone,
	AlertCircle,
	CheckCircle,
	Info,
	ExternalLink,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

export default function A2PRegistrationPage() {
	const router = useRouter();

	const {
		data: twilioSettings,
		refetch,
		isLoading: isLoadingSettings,
	} = useApiQuery<Response<TwilioCredentials>>(
		["twilio-settings"],
		"/settings/twilio"
	);

	const handleRegistrationComplete = () => {
		refetch();
	};

	const handleBackToSettings = () => {
		router.push("/settings?tab=sms");
	};

	// Show loading state while fetching data
	if (isLoadingSettings) {
		return (
			<div className="flex-grow h-full overflow-y-auto w-full">
				<div className="w-full max-w-5xl flex flex-col gap-6">
					<div className="flex items-center justify-between">
						<PageHeader
							title="A2P 10DLC Registration"
							description="Register your phone number for A2P 10DLC messaging"
						/>
						<Button
							variant="outline"
							onClick={handleBackToSettings}
							className="flex items-center gap-2"
						>
							<ArrowLeft className="h-4 w-4" />
							Back to Settings
						</Button>
					</div>
					<Separator />
					<div className="w-full space-y-4">
						<Skeleton className="h-8 w-1/3 mb-4" />
						<Skeleton className="h-32 w-full" />
						<Skeleton className="h-32 w-full" />
					</div>
				</div>
			</div>
		);
	}

	const hasPhoneNumber = !!twilioSettings?.data?.phoneNumber;
	const hasA2PRegistration =
		!!twilioSettings?.data?.a2pRegistration?.isRegistered;
	const registrationStatus =
		twilioSettings?.data?.a2pRegistration?.status || "pending";

	if (!hasPhoneNumber) {
		return (
			<div className="flex-grow h-full overflow-y-auto w-full">
				<div className="w-full max-w-5xl flex flex-col gap-6">
					<div className="flex items-center justify-between">
						<PageHeader
							title="A2P 10DLC Registration"
							description="Register your phone number for A2P 10DLC messaging"
						/>
						<Button
							variant="outline"
							onClick={handleBackToSettings}
							className="flex items-center gap-2"
						>
							<ArrowLeft className="h-4 w-4" />
							Back to Settings
						</Button>
					</div>
					<Separator />
					<Card className="border-2 border-dashed">
						<CardHeader className="pb-3">
							<div className="flex items-center gap-2">
								<div className="bg-primary/10 p-2 rounded-full">
									<Phone className="h-5 w-5 text-primary" />
								</div>
								<CardTitle>Phone Number Required</CardTitle>
							</div>
							<CardDescription className="pt-2">
								You need a phone number before you can register for A2P 10DLC
							</CardDescription>
						</CardHeader>
						<CardContent className="pb-2">
							<Alert className="mb-4">
								<AlertCircle className="h-4 w-4" />
								<AlertTitle>Missing Phone Number</AlertTitle>
								<AlertDescription>
									A2P 10DLC registration requires a phone number. Please
									generate a phone number in the SMS settings first.
								</AlertDescription>
							</Alert>
						</CardContent>
						<CardFooter className="flex justify-center pt-2">
							<Button onClick={handleBackToSettings} className="gap-2">
								Go to SMS Settings
								<ArrowLeft className="h-4 w-4" />
							</Button>
						</CardFooter>
					</Card>
				</div>
			</div>
		);
	}

	return (
		<div className="flex-grow h-full overflow-y-auto w-full">
			<div className="w-full flex flex-col gap-6">
				<div className="flex items-center justify-between">
					<PageHeader
						title="A2P 10DLC Registration"
						description="Register your phone number for A2P 10DLC messaging"
					/>
					<Button
						variant="outline"
						onClick={handleBackToSettings}
						className="flex items-center gap-2"
					>
						<ArrowLeft className="h-4 w-4" />
						Back to Settings
					</Button>
				</div>
				<Separator />

				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					{/* Main content area */}
					<div className="md:col-span-2">
						<Card>
							<CardHeader className="pb-3 border-b">
								<div className="flex items-center justify-between">
									<CardTitle>A2P 10DLC Registration Form</CardTitle>
									{hasA2PRegistration && (
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<Badge
														variant={
															registrationStatus === "approved"
																? "default"
																: "secondary"
														}
														className="cursor-help"
													>
														{registrationStatus.charAt(0).toUpperCase() +
															registrationStatus.slice(1)}
													</Badge>
												</TooltipTrigger>
												<TooltipContent>
													<p>Your registration is {registrationStatus}</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									)}
								</div>
								<CardDescription>
									Complete all required information to register your phone
									number
								</CardDescription>
							</CardHeader>
							<CardContent className="pt-6">
								<A2PRegistrationForm
									phoneNumber={twilioSettings?.data?.phoneNumber || ""}
									a2pRegistration={twilioSettings?.data?.a2pRegistration}
									onRegistrationComplete={handleRegistrationComplete}
								/>
							</CardContent>
						</Card>
					</div>
					{/* Sidebar with information */}
					<div className="md:col-span-1 space-y-4">
						<Card>
							<CardHeader className="pb-3">
								<div className="flex items-center gap-2">
									<div className="bg-primary/10 p-2 rounded-full">
										<Info className="h-5 w-5 text-primary" />
									</div>
									<CardTitle className="text-base">
										What is A2P 10DLC?
									</CardTitle>
								</div>
							</CardHeader>
							<CardContent className="text-sm">
								<p className="mb-3">
									<strong>A2P 10DLC</strong> (Application-to-Person 10-Digit
									Long Code) is a messaging solution that allows businesses to
									send SMS messages to customers using a standard 10-digit phone
									number.
								</p>
								<p className="mb-3">
									Registration is <strong>required</strong> to ensure high
									deliverability rates and avoid carrier filtering.
								</p>
								<div className="bg-muted p-3 rounded-md">
									<h4 className="font-medium mb-2">
										Benefits of Registration:
									</h4>
									<ul className="list-disc list-inside space-y-1">
										<li>Higher throughput rates</li>
										<li>Better deliverability</li>
										<li>Reduced filtering</li>
										<li>Improved sender reputation</li>
									</ul>
								</div>
							</CardContent>
							<CardFooter className="pt-0">
								<Button
									variant="outline"
									className="w-full text-xs gap-1"
									onClick={() =>
										window.open(
											"https://www.twilio.com/docs/messaging/a2p-10dlc",
											"_blank"
										)
									}
								>
									Learn More
									<ExternalLink className="h-3 w-3" />
								</Button>
							</CardFooter>
						</Card>

						<Card>
							<CardHeader className="pb-3">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2">
										<div className="bg-primary/10 p-2 rounded-full">
											<Phone className="h-5 w-5 text-primary" />
										</div>
										<CardTitle className="text-base">Your Number</CardTitle>
									</div>
									{hasA2PRegistration && (
										<Badge
											variant={
												registrationStatus === "approved"
													? "default"
													: "secondary"
											}
										>
											{registrationStatus.charAt(0).toUpperCase() +
												registrationStatus.slice(1)}
										</Badge>
									)}
								</div>
							</CardHeader>
							<CardContent>
								<div className="flex items-center justify-between mb-2">
									<span className="text-sm font-medium">Phone Number:</span>
									<span className="font-mono">
										{twilioSettings?.data?.phoneNumber}
									</span>
								</div>
								{hasA2PRegistration && (
									<>
										<div className="flex items-center justify-between mb-2">
											<span className="text-sm font-medium">
												Registration Status:
											</span>
											<Badge
												variant={
													registrationStatus === "approved"
														? "default"
														: "secondary"
												}
											>
												{registrationStatus.charAt(0).toUpperCase() +
													registrationStatus.slice(1)}
											</Badge>
										</div>
										<div className="flex items-center justify-between">
											<span className="text-sm font-medium">
												Registration Date:
											</span>
											<span className="text-sm">
												{new Date().toLocaleDateString()}
											</span>
										</div>
									</>
								)}
							</CardContent>
						</Card>

						<Alert>
							<AlertCircle className="h-4 w-4" />
							<AlertTitle>Registration Process</AlertTitle>
							<AlertDescription className="mt-2">
								<p className="mb-2">
									The registration process has multiple steps and may take 1-3
									business days for approval.
								</p>
								<p>
									All information provided must be accurate to avoid rejection.
								</p>
							</AlertDescription>
						</Alert>
					</div>
				</div>
			</div>
		</div>
	);
}
