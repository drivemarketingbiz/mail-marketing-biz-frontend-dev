"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
} from "@/components/ui/carousel";
import {
	CheckCircle,
	Lightbulb,
	Sparkles,
	ChevronLeft,
	ChevronRight,
	HelpCircle,
	Zap,
	RefreshCw,
	Edit3,
	AlertTriangle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { CarouselApi } from "@/components/ui/carousel";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { useApiMutation } from "@/hooks/useApi";
import { useToast } from "@/components/ui/use-toast";
import { useErrorToast } from "@/hooks/useErrorToast";
import { Response } from "@/interfaces/response";
import {
	BrandPromise,
	GenerateBrandPromiseRequest,
	SaveBrandPromisesRequest,
} from "@/interfaces/brand-promise";

export default function BrandPromisePage() {
	const [selectedPromises, setSelectedPromises] = useState<BrandPromise[]>([]);
	const [brandPromises, setBrandPromises] = useState<BrandPromise[]>([]);
	const [showWarningDialog, setShowWarningDialog] = useState(false);
	const [showPromptDialog, setShowPromptDialog] = useState(false);
	const [customPrompt, setCustomPrompt] = useState("");
	const [currentSlide, setCurrentSlide] = useState(0);
	const [api, setApi] = useState<CarouselApi>();
	const router = useRouter();
	const { toast } = useToast();
	const showErrorToast = useErrorToast();

	const generateBrandPromisesMutation = useApiMutation<
		Response<BrandPromise[]>,
		GenerateBrandPromiseRequest
	>("/brand-promise/generate", "POST", {
		onSuccess: (response) => {
			setBrandPromises(response.data);
			setSelectedPromises([]);
			setShowPromptDialog(false);
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const { mutate: generateBrandPromises, isPending: isGenerating } =
		generateBrandPromisesMutation;

	const { mutate: saveBrandPromises, isPending: isSaving } = useApiMutation<
		Response<BrandPromise[]>,
		SaveBrandPromisesRequest
	>("/brand-promise/save", "POST", {
		onSuccess: () => {
			toast({
				title: "Brand promises saved successfully",
				description: "Your selected brand promises have been saved.",
			});
			router.push("/dashboard");
		},
		onError: (error) => {
			showErrorToast(error);
		},
	});

	const selectedCount = selectedPromises.length;

	useEffect(() => {
		if (api) {
			api.on("select", () => {
				setCurrentSlide(api.selectedScrollSnap());
			});
		}
	}, [api]);

	useEffect(() => {
		generateBrandPromises({
			params: {},
			body: {},
		});
	}, []);

	const handleBrandPromiseSelect = (promise: BrandPromise) => {
		const isSelected = selectedPromises.some((p) => p.id === promise.id);

		if (isSelected) {
			setSelectedPromises((prev) => prev.filter((p) => p.id !== promise.id));
		} else {
			if (selectedPromises.length >= 3) {
				toast({
					title: "Maximum selection reached",
					description: "You can select up to 3 brand promises.",
					variant: "destructive",
				});
				return;
			}
			setSelectedPromises((prev) => [...prev, promise]);
		}
	};

	const handleContinue = () => {
		if (selectedCount < 2) {
			toast({
				title: "Please select at least 2 brand promises",
				description:
					"You need to select at least 2 brand promises for testing purposes.",
				variant: "destructive",
			});
			return;
		}
		setShowWarningDialog(true);
	};

	const handleConfirmAndSave = () => {
		const savablePromises = selectedPromises.map(
			({ id, createdAt, updatedAt, ...rest }) => ({
				...rest,
				isSelected: true,
			})
		);

		saveBrandPromises({
			params: {},
			body: { brandPromises: savablePromises },
		});
		setShowWarningDialog(false);
	};

	const handleRegenerateWithPrompt = () => {
		generateBrandPromises({
			params: { new: "true" },
			body: { customPrompt: customPrompt.trim() || undefined },
		});
	};

	const handleOpenPromptDialog = () => {
		setShowPromptDialog(true);
	};

	if (isGenerating && brandPromises.length === 0) {
		return (
			<div className="w-full max-w-xl mx-auto p-8">
				<div className="text-center space-y-6">
					<div className="animate-pulse">
						<Sparkles className="w-16 h-16 mx-auto text-primary mb-4" />
					</div>

					<div className="space-y-2">
						<h2 className="text-2xl font-bold text-gray-900">
							Generating Your Brand Promises
						</h2>
						<p className="text-gray-600">
							We're analyzing your business profile and creating personalized
							brand promises that will resonate with your ideal customers...
						</p>
					</div>

					<div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
						<div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent"></div>
						<span>This usually takes 30-60 seconds</span>
					</div>
				</div>
			</div>
		);
	}

	if (brandPromises.length === 0) {
		return (
			<div className="w-full max-w-xl mx-auto p-8">
				<div className="text-center space-y-6 flex flex-col items-center">
					<Lightbulb className="w-16 h-16 mx-auto text-gray-400 mb-4" />
					<div className="space-y-2">
						<h2 className="text-2xl font-bold text-gray-900">
							No Brand Promises Found
						</h2>
						<p className="text-gray-600">
							Let's generate some personalized brand promises for your business.
						</p>
					</div>
					<Button
						onClick={() => generateBrandPromises({ params: {}, body: {} })}
						disabled={isGenerating}
					>
						{isGenerating && (
							<div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
						)}
						Generate Brand Promises
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="w-full max-w-6xl mx-auto p-6 space-y-8">
			<div className="text-center space-y-6">
				<div className="flex items-center justify-center gap-1 mb-2">
					<h1 className="text-3xl font-bold text-gray-900">
						Here Are Your Custom Brand Promises
					</h1>
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger asChild>
								<button className="ml-2 p-1 rounded-full hover:bg-gray-100 transition-colors">
									<HelpCircle className="w-5 h-5 text-gray-400" />
								</button>
							</TooltipTrigger>
							<TooltipContent className="max-w-sm p-4 text-sm">
								<div className="space-y-2">
									<p className="font-semibold">What are Brand Promises?</p>
									<p>
										These are bold statements that tell your customers exactly
										what transformation they'll experience, how quickly they'll
										see results, and why they can trust it will work.
									</p>
									<p className="text-xs text-gray-600">
										Each promise combines your dream outcome + timeline +
										guarantee into one powerful sentence.
									</p>
								</div>
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</div>

				<p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
					Based on your business profile, we've crafted {brandPromises.length}{" "}
					powerful brand promises that speak directly to what your customers
					really want.
					<strong className="text-gray-800">
						{" "}
						Pick 2-3 that make you think "Yes, this is exactly what I help
						people achieve!"
					</strong>
				</p>

				<div className="flex flex-col sm:flex-row items-center justify-between gap-6 mt-8">
					<div className="flex items-center gap-4">
						<Badge variant="outline" className="px-4 py-2 text-base">
							<Zap className="w-4 h-4 mr-2" />
							Selected: {selectedCount}/3
						</Badge>

						<div className="flex items-center gap-2 text-sm text-gray-500">
							<span>Viewing:</span>
							<Badge variant="secondary" className="px-2 py-1">
								{currentSlide + 1} of {brandPromises.length}
							</Badge>
						</div>
					</div>

					<div className="flex items-center gap-3">
						<Dialog open={showPromptDialog} onOpenChange={setShowPromptDialog}>
							<DialogTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									onClick={handleOpenPromptDialog}
								>
									<Edit3 className="w-4 h-4 mr-2" />
									Edit & Regenerate
								</Button>
							</DialogTrigger>
							<DialogContent className="sm:max-w-lg">
								<DialogHeader>
									<DialogTitle className="flex items-center gap-2">
										<RefreshCw className="w-5 h-5 text-primary" />
										Customize Your Brand Promises
									</DialogTitle>
									<DialogDescription>
										Add any additional context or specific details you'd like us
										to consider when regenerating your brand promises.
									</DialogDescription>
								</DialogHeader>
								<div className="space-y-4">
									<div>
										<Label
											htmlFor="custom-prompt"
											className="text-sm font-medium"
										>
											Additional Context (Optional)
										</Label>
										<Textarea
											id="custom-prompt"
											placeholder="e.g., Focus more on premium positioning, emphasize quick results, target luxury market..."
											value={customPrompt}
											onChange={(e) => setCustomPrompt(e.target.value)}
											className="mt-2 min-h-[100px]"
										/>
									</div>
									<div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
										<div className="flex items-start gap-2">
											<AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
											<div className="text-sm text-amber-800">
												<p className="font-semibold mb-1">
													Keep Your Promises BOLD
												</p>
												<p>
													Remember: BOLD brand promises move people to action.
													Focus on the last and best possible outcome of using
													your service. Not what your service can provide, but
													what happens after the service; are they happier? Do
													they make more money? Are they the envy of the
													neighborhood? People want status, help them see how
													your service provides it.
												</p>
											</div>
										</div>
									</div>
								</div>
								<DialogFooter className="gap-2">
									<Button
										variant="outline"
										onClick={() => setShowPromptDialog(false)}
									>
										Cancel
									</Button>
									<Button
										onClick={handleRegenerateWithPrompt}
										disabled={isGenerating}
									>
										{isGenerating && (
											<div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
										)}
										<RefreshCw className="w-4 h-4 mr-2" />
										Regenerate
									</Button>
								</DialogFooter>
							</DialogContent>
						</Dialog>

						<Button
							onClick={handleContinue}
							disabled={selectedCount < 2 || isSaving}
							size="lg"
							className="px-8"
						>
							{isSaving && (
								<div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
							)}
							Continue with Selected ({selectedCount})
						</Button>
					</div>
				</div>
			</div>

			{isGenerating && brandPromises.length > 0 && (
				<div className="text-center py-4 bg-blue-50 rounded-lg border border-blue-200">
					<div className="flex items-center justify-center gap-2">
						<div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent"></div>
						<p className="text-blue-700 font-medium">
							Regenerating your brand promises with new context...
						</p>
					</div>
				</div>
			)}

			<Carousel setApi={setApi} className="w-full">
				<CarouselContent className="-ml-4">
					{brandPromises.map((promise, index) => {
						const isSelected = selectedPromises.some(
							(p) => p.id === promise.id
						);

						return (
							<CarouselItem key={promise.id} className="pl-4 md:basis-1/2">
								<Card
									className={`relative cursor-pointer transition-all duration-300 hover:shadow-sm h-full border-2 flex flex-col ${
										isSelected
											? "border-primary bg-primary/5"
											: "border-gray-200 hover:border-gray-300 bg-white"
									}`}
									onClick={() => handleBrandPromiseSelect(promise)}
								>
									<CardHeader className="pb-6">
										<div className="flex items-center justify-between mb-4">
											<div className="flex items-center gap-3">
												<div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
													<span className="text-sm font-semibold text-gray-700">
														{index + 1}
													</span>
												</div>
												<Badge
													variant="outline"
													className="text-xs font-medium"
												>
													Option {index + 1}
												</Badge>
											</div>
											{isSelected && (
												<div className="flex items-center gap-2">
													<CheckCircle className="w-5 h-5 text-primary" />
													<span className="text-sm font-medium text-primary">
														Selected
													</span>
												</div>
											)}
										</div>

										<div className="space-y-4">
											<h3 className="text-lg font-medium text-gray-800 leading-relaxed">
												{promise.fullPromise}
											</h3>
										</div>
									</CardHeader>

									<CardContent className="space-y-6 flex-1 flex flex-col">
										<div className="grid grid-cols-1 gap-4">
											<div className="p-4 bg-gray-50 rounded-lg">
												<div className="flex items-start gap-3">
													<div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
													<div>
														<p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
															Dream Outcome
														</p>
														<p className="text-sm text-gray-800 leading-relaxed">
															{promise.dreamOutcome}
														</p>
													</div>
												</div>
											</div>

											<div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-lg">
												<div className="flex items-start gap-3">
													<div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
													<div>
														<p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
															Timeline
														</p>
														<p className="text-sm font-medium text-gray-800">
															{promise.timeToOutcome}
														</p>
													</div>
												</div>
												<div className="flex items-start gap-3">
													<div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
													<div>
														<p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
															Guarantee
														</p>
														<p className="text-sm font-medium text-gray-800">
															{promise.likelihoodOfOutcome}
														</p>
													</div>
												</div>
											</div>
										</div>

										<div className="border-t pt-4">
											<div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
												<div className="flex items-center gap-2 mb-2">
													<span className="text-sm font-bold text-primary">
														🎁 BONUS
													</span>
												</div>
												<p className="text-sm font-semibold text-gray-900">
													{promise.stackedValue}
												</p>
											</div>
										</div>

										<div className="space-y-3 flex-1">
											<p className="text-sm font-semibold text-gray-700">
												What you'll experience:
											</p>
											<ul className="space-y-2">
												{promise.benefits.map((benefit, idx) => (
													<li
														key={idx}
														className="text-sm text-gray-700 flex items-start gap-3"
													>
														<CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
														<span className="leading-relaxed">{benefit}</span>
													</li>
												))}
											</ul>
										</div>
									</CardContent>
								</Card>
							</CarouselItem>
						);
					})}
				</CarouselContent>

				<div className="flex items-center justify-center gap-4 mt-6">
					<Button
						variant="outline"
						size="sm"
						onClick={() => api?.scrollPrev()}
						disabled={currentSlide === 0}
					>
						<ChevronLeft className="w-4 h-4 mr-1" />
						Previous
					</Button>

					<div className="flex space-x-2">
						{brandPromises.map((_, index) => (
							<button
								key={index}
								className={`w-2 h-2 rounded-full transition-colors ${
									index === currentSlide ? "bg-primary" : "bg-gray-300"
								}`}
								onClick={() => api?.scrollTo(index)}
							/>
						))}
					</div>

					<Button
						variant="outline"
						size="sm"
						onClick={() => api?.scrollNext()}
						disabled={currentSlide === brandPromises.length - 1}
					>
						Next
						<ChevronRight className="w-4 h-4 ml-1" />
					</Button>
				</div>
			</Carousel>

			<AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
				<AlertDialogContent className="max-w-lg">
					<AlertDialogHeader>
						<AlertDialogTitle className="flex items-center gap-2 text-lg">
							<AlertTriangle className="w-6 h-6 text-amber-500" />
							Important: Keep Your Promises BOLD
						</AlertDialogTitle>
						<AlertDialogDescription className="space-y-4 text-left text-base leading-relaxed">
							<p>
								You're welcome to edit this, but please keep in mind{" "}
								<strong>BOLD brand promises move people to action</strong>.
								Focus on the last and best possible outcome of using your
								service.
							</p>
							<p>
								Not what your service can provide, but what happens after the
								service; are they happier? Do they make more money? Are they the
								envy of the neighborhood?
							</p>
							<p className="font-semibold text-amber-800">
								People want status, help them see how your service provides it.
							</p>
							<div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
								<p className="text-sm text-amber-800">
									You've selected{" "}
									<strong>{selectedCount} brand promises</strong> for testing.
									These will be used across your marketing campaigns.
								</p>
							</div>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Go Back to Review</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleConfirmAndSave}
							disabled={isSaving}
							className="bg-primary hover:bg-primary/90"
						>
							{isSaving && (
								<div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
							)}
							Yes, Save These Promises
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
