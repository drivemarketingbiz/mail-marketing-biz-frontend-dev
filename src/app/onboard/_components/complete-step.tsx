"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { CheckCircle, ArrowRight, Sparkles } from "lucide-react";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { Response } from "@/interfaces/response";

interface CompleteStepProps {
	onStepChange?: (step: string) => void;
}

const CompleteStep: React.FC<CompleteStepProps> = ({ onStepChange }) => {
	const router = useRouter();
	const { toast } = useToast();

	// Complete simple onboarding mutation
	const {
		mutate: completeSimpleOnboarding,
		isPending: isCompletingOnboarding,
	} = useApiMutation<Response<any>, {}, {}>(
		() => "/onboarding/simple-complete",
		"POST",
		{
			onSuccess: () => {
				// Redirect to conversations after successful completion
				setTimeout(() => {
					router.push("/conversations");
				}, 1500);
			},
			onError: (error) => {
				toast({
					variant: "destructive",
					title: "Error completing setup",
					description:
						error.response?.data?.meta?.errors?.[0] || "An error occurred",
				});
			},
		}
	);

	const handleGoToDashboard = () => {
		completeSimpleOnboarding({
			params: {},
			body: {},
		});
	};

	const handleSkip = () => {
		router.push("/conversations");
	};

	return (
		<div className="max-w-2xl mx-auto text-center space-y-8">
			<div className="space-y-6">
				<div className="space-y-4">
					<h1 className="text-4xl font-bold text-foreground">
						You're All Set! 🎉
					</h1>
					<p className="text-xl text-muted-foreground max-w-lg mx-auto">
						Congratulations! Your essential communications are now configured
						and ready to help you connect with your customers.
					</p>
				</div>
			</div>

			<div className="bg-muted/30 p-8 rounded-2xl border border-muted">
				<h2 className="text-xl font-semibold text-foreground mb-4">
					What You've Accomplished
				</h2>
				<div className="grid gap-4 text-left">
					<div className="flex items-start gap-3">
						<CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
						<div>
							<p className="font-medium text-foreground">
								Email Connection Ready
							</p>
							<p className="text-sm text-muted-foreground">
								You can now send automated emails and email campaigns
							</p>
						</div>
					</div>
					<div className="flex items-start gap-3">
						<CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
						<div>
							<p className="font-medium text-foreground">
								SMS Messaging Configured
							</p>
							<p className="text-sm text-muted-foreground">
								Your business phone number and A2P registration are set up
							</p>
						</div>
					</div>
					<div className="flex items-start gap-3">
						<CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
						<div>
							<p className="font-medium text-foreground">
								Quick Setup Complete
							</p>
							<p className="text-sm text-muted-foreground">
								Your essential communication channels are ready to use
							</p>
						</div>
					</div>
				</div>
			</div>

			<div className="space-y-4">
				<p className="text-muted-foreground">
					Ready to start marketing? Let's explore your conversations and see
					what you can accomplish.
				</p>

				<div className="flex flex-col sm:flex-row gap-4 justify-center">
					<Button
						variant="outline"
						onClick={handleGoToDashboard}
						disabled={isCompletingOnboarding}
						size="lg"
						icon={<ArrowRight className="h-4 w-4" />}
					>
						Go to Conversations
					</Button>
				</div>
			</div>
		</div>
	);
};

export default CompleteStep;
