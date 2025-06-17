"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { Progress } from "@/components/ui/progress";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
} from "@/components/ui/carousel";
import {
	CheckCircle,
	Edit3,
	Lightbulb,
	RefreshCw,
	Sparkles,
	Target,
	Clock,
	TrendingUp,
	ChevronLeft,
	ChevronRight,
	MessageSquare,
	HelpCircle,
	Star,
	Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { CarouselApi } from "@/components/ui/carousel";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

interface BrandPromise {
	id: string;
	dreamOutcome: string;
	timeToOutcome: string;
	likelihoodOfOutcome: string;
	fullPromise: string;
	stackedValue: string;
	benefits: string[];
	isSelected: boolean;
}

const mockBrandPromises: BrandPromise[] = [
	{
		id: "1",
		dreamOutcome:
			"Become the business owner who never worries about where the next customer will come from",
		timeToOutcome: "within 30 days",
		likelihoodOfOutcome:
			"backed by our 97% client success rate and money-back guarantee",
		fullPromise:
			"Become the business owner who never worries about where the next customer will come from within 30 days, backed by our 97% client success rate and money-back guarantee.",
		stackedValue:
			"FastTrack Advantage Pack: Your first 50 leads researched and verified by our team (worth $997)",
		benefits: [
			"Sleep peacefully knowing your pipeline is always full",
			"Gain the confidence to plan bigger and dream larger",
			"Become the envy of competitors who still struggle with lead generation",
		],
		isSelected: false,
	},
	{
		id: "2",
		dreamOutcome:
			"Experience the pride of being the business everyone talks about and recommends",
		timeToOutcome: "within 60 days",
		likelihoodOfOutcome:
			"guaranteed by our 5-year track record of 89% client revenue increases",
		fullPromise:
			"Experience the pride of being the business everyone talks about and recommends within 60 days, guaranteed by our 5-year track record of 89% client revenue increases.",
		stackedValue:
			"Authority Builder Toolkit: Custom thought leadership content calendar + 10 ready-to-publish articles (worth $1,497)",
		benefits: [
			"Feel the satisfaction of customers choosing you over competitors",
			"Enjoy the respect that comes with being recognized as an industry leader",
			"Attract premium clients who happily pay higher prices",
		],
		isSelected: false,
	},
	{
		id: "3",
		dreamOutcome:
			"Live the freedom of a business that grows while you focus on what you love most",
		timeToOutcome: "within 90 days",
		likelihoodOfOutcome:
			"proven by 15 years in business and 2,000+ successful transformations",
		fullPromise:
			"Live the freedom of a business that grows while you focus on what you love most within 90 days, proven by 15 years in business and 2,000+ successful transformations.",
		stackedValue:
			"Freedom Formula Accelerator: Complete automation blueprint + 3 months of implementation support (worth $2,997)",
		benefits: [
			"Reclaim your evenings and weekends for family and personal time",
			"Feel the relief of systems that work even when you're not there",
			"Experience the joy of passive income flowing in consistently",
		],
		isSelected: false,
	},
	{
		id: "4",
		dreamOutcome:
			"Become the success story that inspires others and makes your family proud",
		timeToOutcome: "within 6 months",
		likelihoodOfOutcome:
			"backed by 94% of our clients reaching 7-figure revenue within 12 months",
		fullPromise:
			"Become the success story that inspires others and makes your family proud within 6 months, backed by 94% of our clients reaching 7-figure revenue within 12 months.",
		stackedValue:
			"Million Dollar Mindset Masterclass: Exclusive access to our 7-figure CEO community + monthly strategy sessions (worth $4,997)",
		benefits: [
			"Feel the pride of achieving what others only dream about",
			"Gain the financial security that lets you say yes to opportunities",
			"Build a legacy business that creates generational wealth",
		],
		isSelected: false,
	},
	{
		id: "5",
		dreamOutcome:
			"Enjoy the peace of mind that comes with predictable, growing monthly revenue",
		timeToOutcome: "starting within 45 days",
		likelihoodOfOutcome:
			"or we work for free until you hit your first $10K month",
		fullPromise:
			"Enjoy the peace of mind that comes with predictable, growing monthly revenue starting within 45 days, or we work for free until you hit your first $10K month.",
		stackedValue:
			"Revenue Rocket Booster: Custom sales funnel build + 6 months of optimization (worth $3,497)",
		benefits: [
			"Sleep better knowing exactly what next month's income will be",
			"Feel confident making investments in your business and personal life",
			"Experience the security of multiple revenue streams working for you",
		],
		isSelected: false,
	},
	{
		id: "6",
		dreamOutcome:
			"Become the dominant force in your market that competitors fear and customers adore",
		timeToOutcome: "within 4 months",
		likelihoodOfOutcome:
			"guaranteed by our exclusive market domination system with 91% success rate",
		fullPromise:
			"Become the dominant force in your market that competitors fear and customers adore within 4 months, guaranteed by our exclusive market domination system with 91% success rate.",
		stackedValue:
			"Market Domination Arsenal: Complete competitive intelligence report + reputation management system (worth $1,997)",
		benefits: [
			"Feel the satisfaction of owning your local market completely",
			"Enjoy the power of setting prices instead of competing on them",
			"Experience the thrill of competitors copying your every move",
		],
		isSelected: false,
	},
];

export default function BrandPromisePage() {
	const [isLoading, setIsLoading] = useState(true);
	const [loadingProgress, setLoadingProgress] = useState(0);
	const [brandPromises, setBrandPromises] = useState<BrandPromise[]>([]);
	const [selectedCount, setSelectedCount] = useState(0);
	const [showWarningDialog, setShowWarningDialog] = useState(false);
	const [showPromptEditor, setShowPromptEditor] = useState(false);
	const [customPrompt, setCustomPrompt] = useState("");
	const [isRegenerating, setIsRegenerating] = useState(false);
	const [currentSlide, setCurrentSlide] = useState(0);
	const [api, setApi] = useState<CarouselApi>();
	const router = useRouter();

	useEffect(() => {
		const simulateLoading = () => {
			const interval = setInterval(() => {
				setLoadingProgress((prev) => {
					if (prev >= 100) {
						clearInterval(interval);
						setTimeout(() => {
							setIsLoading(false);
							setBrandPromises(mockBrandPromises);
						}, 500);
						return 100;
					}
					return prev + Math.random() * 15;
				});
			}, 200);
		};

		simulateLoading();
	}, []);

	useEffect(() => {
		if (!api) {
			return;
		}

		setCurrentSlide(api.selectedScrollSnap());

		api.on("select", () => {
			setCurrentSlide(api.selectedScrollSnap());
		});
	}, [api]);

	const handleBrandPromiseSelect = (id: string) => {
		const updated = brandPromises.map((promise) => {
			if (promise.id === id) {
				const newSelected = !promise.isSelected;
				const newCount = newSelected ? selectedCount + 1 : selectedCount - 1;

				if (newSelected && selectedCount >= 3) {
					return promise;
				}

				setSelectedCount(newCount);
				return { ...promise, isSelected: newSelected };
			}
			return promise;
		});
		setBrandPromises(updated);
	};

	const handleContinue = () => {
		if (selectedCount < 2) {
			alert("Please select at least 2 brand promises for testing.");
			return;
		}
		setShowWarningDialog(true);
	};

	const handleConfirmAndSave = () => {
		const selectedPromises = brandPromises.filter((p) => p.isSelected);
		console.log("Saving selected brand promises:", selectedPromises);
		setShowWarningDialog(false);
		router.push("/dashboard");
	};

	const handleRegenerateWithPrompt = async () => {
		setIsRegenerating(true);
		setShowPromptEditor(false);

		setTimeout(() => {
			const newPromises = mockBrandPromises.map((promise) => ({
				...promise,
				id: Math.random().toString(),
				isSelected: false,
				fullPromise: promise.fullPromise + " (Enhanced with custom context)",
			}));
			setBrandPromises(newPromises);
			setSelectedCount(0);
			setIsRegenerating(false);
		}, 2000);
	};

	if (isLoading) {
		return (
			<div className="w-full max-w-md mx-auto p-8">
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

					<div className="space-y-3">
						<Progress value={loadingProgress} className="h-2" />
						<p className="text-sm text-gray-500">
							{loadingProgress < 30 && "Analyzing your business profile..."}
							{loadingProgress >= 30 &&
								loadingProgress < 60 &&
								"Identifying your target audience..."}
							{loadingProgress >= 60 &&
								loadingProgress < 90 &&
								"Crafting compelling brand promises..."}
							{loadingProgress >= 90 &&
								"Finalizing your personalized options..."}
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
					Based on your business profile, we've crafted 6 powerful brand
					promises that speak directly to what your customers really want.
					<strong className="text-gray-800">
						{" "}
						Take a look and pick the 2-3 that make you think "Yes, this is
						exactly what I help people achieve!"
					</strong>
				</p>

				<div className="flex items-center justify-center gap-6 mt-8">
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

					<Dialog open={showPromptEditor} onOpenChange={setShowPromptEditor}>
						<DialogTrigger asChild>
							<Button variant="outline" size="sm">
								<Edit3 className="w-4 h-4 mr-2" />
								Customize Prompts
							</Button>
						</DialogTrigger>
						<DialogContent className="max-w-2xl">
							<DialogHeader>
								<DialogTitle className="flex items-center gap-2">
									<Sparkles className="w-5 h-5 text-primary" />
									Fine-Tune Your Brand Promises
								</DialogTitle>
								<DialogDescription>
									Want to adjust the focus? Add specific details about your
									business, target audience, or unique selling points to
									regenerate more targeted brand promises.
								</DialogDescription>
							</DialogHeader>
							<div className="space-y-4">
								<Textarea
									placeholder="Example: 'Focus more on busy entrepreneurs who value time savings' or 'Emphasize our 24/7 support and local expertise' or 'Target small business owners worried about cash flow'..."
									value={customPrompt}
									onChange={(e) => setCustomPrompt(e.target.value)}
									rows={6}
									className="resize-none"
								/>
							</div>
							<DialogFooter>
								<Button
									variant="outline"
									onClick={() => setShowPromptEditor(false)}
								>
									Cancel
								</Button>
								<Button
									onClick={handleRegenerateWithPrompt}
									loading={isRegenerating}
								>
									<RefreshCw className="w-4 h-4 mr-2" />
									Regenerate Promises
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</div>
			</div>

			{isRegenerating && (
				<div className="text-center py-8">
					<div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
					<p className="text-gray-600">
						Regenerating with your custom context...
					</p>
				</div>
			)}

			<div className="relative">
				<Carousel
					setApi={setApi}
					className="w-full max-w-6xl mx-auto"
					opts={{
						align: "start",
						loop: false,
						startIndex: 0,
					}}
				>
					<CarouselContent className="p-4">
						{brandPromises.map((promise, index) => (
							<CarouselItem key={promise.id} className="md:basis-1/2">
								<Card
									className={`relative cursor-pointer transition-all duration-300 hover:shadow-sm h-full border-2 ${
										promise.isSelected
											? "border-primary bg-primary/5"
											: "border-gray-200 hover:border-gray-300 bg-white"
									}`}
									onClick={() => handleBrandPromiseSelect(promise.id)}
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
											{promise.isSelected && (
												<div className="flex items-center gap-2">
													<CheckCircle className="w-5 h-5 text-primary" />
													<span className="text-sm font-medium text-primary">
														Selected
													</span>
												</div>
											)}
										</div>

										<div className="space-y-4">
											<h3 className="text-xl font-bold text-gray-900 leading-tight">
												{promise.fullPromise}
											</h3>
										</div>
									</CardHeader>

									<CardContent className="space-y-6">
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

											<div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
												<div className="flex items-center gap-3">
													<div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
													<div>
														<p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
															Timeline
														</p>
														<p className="text-sm font-medium text-gray-800">
															{promise.timeToOutcome}
														</p>
													</div>
												</div>
												<div className="flex items-center gap-3">
													<div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
													<div>
														<p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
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

										<div className="space-y-3">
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
						))}
					</CarouselContent>
				</Carousel>

				<div className="flex items-center justify-end gap-2 mt-4 pr-4">
					<Button
						variant="outline"
						size="sm"
						onClick={() => api?.scrollPrev()}
						disabled={currentSlide === 0}
						className="h-10 w-10 p-0"
					>
						<ChevronLeft className="w-4 h-4" />
					</Button>
					<Button
						size="sm"
						onClick={() => api?.scrollNext()}
						disabled={currentSlide >= brandPromises.length - 2}
						className="h-10 w-10 p-0"
					>
						<ChevronRight className="w-4 h-4" />
					</Button>
				</div>
			</div>

			<div className="flex justify-center">
				<Button
					size="lg"
					onClick={handleContinue}
					disabled={selectedCount < 2}
					className="px-12 py-3 text-base"
				>
					Continue with Selected Promises ({selectedCount})
				</Button>
			</div>

			<AlertDialog open={showWarningDialog} onOpenChange={setShowWarningDialog}>
				<AlertDialogContent className="max-w-2xl">
					<AlertDialogHeader>
						<AlertDialogTitle className="flex items-center gap-2">
							<Sparkles className="w-5 h-5 text-primary" />
							Ready to Create Bold Brand Promises?
						</AlertDialogTitle>
						<AlertDialogDescription className="text-left space-y-3 pt-2">
							<p className="font-medium text-gray-900">
								You're welcome to edit these, but please keep in mind BOLD brand
								promises move people to action.
							</p>
							<p>
								Focus on the <strong>last and best possible outcome</strong> of
								using your service. Not what your service can provide, but what
								happens after the service:
							</p>
							<ul className="list-disc list-inside space-y-1 text-sm ml-4">
								<li>Are they happier?</li>
								<li>Do they make more money?</li>
								<li>Are they the envy of their neighborhood?</li>
							</ul>
							<p className="font-medium text-primary">
								People want status. Help them see how your service provides it.
							</p>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Go Back to Edit</AlertDialogCancel>
						<AlertDialogAction onClick={handleConfirmAndSave}>
							Save & Continue
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
