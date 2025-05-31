import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Star,
	ExternalLink,
	AlertCircle,
	Download,
	CheckCircle,
	Loader2,
} from "lucide-react";
import {
	ReviewInfo,
	reviewPlatforms,
	FetchReviewsResponse,
} from "./content-social-proof-types";
import { useApiMutation } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { useErrorToast } from "@/hooks/useErrorToast";
import { useToast } from "@/components/ui/use-toast";

interface ReviewsFormStepProps {
	formData: ReviewInfo;
	onReviewsChange: (field: keyof ReviewInfo, value: any) => void;
}

const ReviewsFormStep: React.FC<ReviewsFormStepProps> = ({
	formData,
	onReviewsChange,
}) => {
	const [isFetching, setIsFetching] = useState(false);
	const showErrorToast = useErrorToast();
	const { toast } = useToast();

	const selectedPlatform = reviewPlatforms.find(
		(p) => p.id === formData.platform
	);
	const isOtherPlatform = formData.platform === "other";

	const { mutate: fetchReviews } = useApiMutation<
		Response<FetchReviewsResponse>,
		{
			platform: string;
			url: string;
			customPlatform?: string;
		}
	>("/onboarding/fetch-reviews", "POST", {
		onSuccess: (response) => {
			const data = response.data;
			if (data.success) {
				onReviewsChange("fetchedReviews", data.reviews);
				onReviewsChange("isReviewsFetched", true);
				toast({
					title: "Reviews Fetched Successfully",
					description: `Found ${data.totalCount} reviews from ${data.platform}`,
				});
			} else {
				toast({
					title: "Failed to Fetch Reviews",
					description:
						data.error || "Unable to fetch reviews from the provided URL",
					variant: "destructive",
				});
			}
			setIsFetching(false);
		},
		onError: (error) => {
			setIsFetching(false);
			showErrorToast(error);
		},
	});

	const handlePlatformChange = (platformId: string) => {
		onReviewsChange("platform", platformId);
		// Reset URL when platform changes
		onReviewsChange("url", "");
		// Reset custom platform when changing to a predefined platform
		if (platformId !== "other") {
			onReviewsChange("customPlatform", "");
		}
		// Reset fetched reviews
		onReviewsChange("fetchedReviews", []);
		onReviewsChange("isReviewsFetched", false);
	};

	const handleFetchReviews = () => {
		if (!formData.platform || !formData.url) {
			toast({
				title: "Missing Information",
				description: "Please select a platform and enter a URL first",
				variant: "destructive",
			});
			return;
		}

		if (isOtherPlatform && !formData.customPlatform) {
			toast({
				title: "Missing Platform Name",
				description: "Please enter the custom platform name",
				variant: "destructive",
			});
			return;
		}

		setIsFetching(true);
		fetchReviews({
			params: undefined,
			body: {
				platform: formData.platform,
				url: formData.url,
				customPlatform: formData.customPlatform,
			},
		});
	};

	const canFetchReviews =
		formData.platform &&
		formData.url &&
		(!isOtherPlatform || formData.customPlatform);

	const formatDate = (dateString: string) => {
		try {
			return new Date(dateString).toLocaleDateString();
		} catch {
			return dateString;
		}
	};

	const renderStars = (rating: number) => {
		return Array.from({ length: 5 }, (_, i) => (
			<Star
				key={i}
				className={`w-4 h-4 ${
					i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
				}`}
			/>
		));
	};

	return (
		<div className="space-y-6 w-full max-w-2xl mx-auto">
			{/* Platform Selection */}
			<div className="space-y-4">
				<div className="flex items-center gap-2">
					<Star className="w-4 h-4 text-primary" />
					<label className="text-sm font-medium text-foreground">
						Select your review platform
					</label>
				</div>

				<Select value={formData.platform} onValueChange={handlePlatformChange}>
					<SelectTrigger className="w-full h-12">
						<SelectValue placeholder="Choose where your reviews are hosted" />
					</SelectTrigger>
					<SelectContent className="max-h-64">
						{reviewPlatforms.map((platform) => (
							<SelectItem key={platform.id} value={platform.id}>
								<div className="flex items-center gap-2">
									<span>{platform.name}</span>
									{platform.id !== "other" && (
										<span className="text-xs text-muted-foreground">
											({platform.example})
										</span>
									)}
								</div>
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{/* Custom Platform Name (for "Other" option) */}
			{isOtherPlatform && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						Platform Name
					</label>
					<Input
						value={formData.customPlatform}
						onChange={(e) => onReviewsChange("customPlatform", e.target.value)}
						placeholder="e.g., Your custom review platform"
						className="w-full h-12"
					/>
				</div>
			)}

			{/* URL Input */}
			{formData.platform && (
				<div className="space-y-2">
					<label className="text-sm font-medium text-foreground">
						{isOtherPlatform ? "Platform" : selectedPlatform?.name} URL
					</label>
					<div className="relative">
						<Input
							value={formData.url}
							onChange={(e) => onReviewsChange("url", e.target.value)}
							placeholder={
								selectedPlatform?.placeholder ||
								"Enter your review platform URL"
							}
							className="w-full h-12 pr-10"
						/>
						{formData.url && (
							<ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
						)}
					</div>
					{selectedPlatform && (
						<p className="text-xs text-muted-foreground">
							Example: {selectedPlatform.example}
						</p>
					)}
				</div>
			)}

			{/* Fetch Reviews Button */}
			{canFetchReviews && !formData.isReviewsFetched && (
				<div className="flex justify-center">
					<Button
						onClick={handleFetchReviews}
						disabled={isFetching}
						className="flex items-center gap-2"
					>
						{isFetching ? (
							<Loader2 className="w-4 h-4 animate-spin" />
						) : (
							<Download className="w-4 h-4" />
						)}
						{isFetching ? "Fetching Reviews..." : "Fetch Reviews"}
					</Button>
				</div>
			)}

			{/* Fetched Reviews Display */}
			{formData.fetchedReviews && formData.fetchedReviews.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<CheckCircle className="w-5 h-5 text-green-500" />
						<h3 className="text-sm font-semibold text-foreground">
							Fetched Reviews ({formData.fetchedReviews.length})
						</h3>
					</div>

					<div className="space-y-3">
						{formData.fetchedReviews.map((review, index) => (
							<div
								key={index}
								className="bg-background border border-border rounded-lg p-4 space-y-2"
							>
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2">
										<span className="font-medium text-sm">{review.name}</span>
										<div className="flex gap-1">
											{renderStars(review.rating)}
										</div>
									</div>
									<span className="text-xs text-muted-foreground">
										{formatDate(review.date)}
									</span>
								</div>
								<p className="text-sm text-muted-foreground leading-relaxed">
									{review.content}
								</p>
							</div>
						))}
					</div>

					<div className="flex justify-center">
						<Button
							variant="outline"
							onClick={handleFetchReviews}
							disabled={isFetching}
							className="flex items-center gap-2"
						>
							{isFetching ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Download className="w-4 h-4" />
							)}
							{isFetching ? "Refetching..." : "Fetch Again"}
						</Button>
					</div>
				</div>
			)}

			{/* Information Box */}
			<div className="bg-muted/30 border border-primary/20 rounded-xl p-4">
				<div className="flex items-start gap-3">
					<AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
					<div className="space-y-2">
						<h3 className="text-sm font-semibold text-foreground">
							How review scraping works
						</h3>
						<div className="text-xs text-muted-foreground space-y-1">
							<p>
								• We'll automatically collect your first 4 reviews from the
								provided URL
							</p>
							<p>• Only publicly visible reviews will be scraped</p>
							<p>
								• Reviews are used to build social proof on your marketing
								materials
							</p>
							<p>• You can always update or remove reviews later</p>
						</div>
					</div>
				</div>
			</div>

			{/* URL Preview */}
			{formData.url && (
				<div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
					<h3 className="text-sm font-medium text-foreground mb-2">
						Review Source Preview
					</h3>
					<div className="flex items-center gap-2 text-sm">
						<span className="text-muted-foreground">Platform:</span>
						<span className="font-medium">
							{isOtherPlatform
								? formData.customPlatform || "Custom Platform"
								: selectedPlatform?.name}
						</span>
					</div>
					<div className="flex items-center gap-2 text-sm mt-1">
						<span className="text-muted-foreground">URL:</span>
						<span className="font-mono text-xs bg-muted px-2 py-1 rounded truncate max-w-xs">
							{formData.url}
						</span>
					</div>
				</div>
			)}

			{/* Progress Indicator */}
			<div className="text-center">
				<p className="text-sm text-muted-foreground">
					{!formData.platform && "Select a platform to get started"}
					{formData.platform &&
						!formData.url &&
						"Enter your review URL to continue"}
					{formData.platform &&
						formData.url &&
						isOtherPlatform &&
						!formData.customPlatform &&
						"Enter the platform name to continue"}
					{formData.platform &&
						formData.url &&
						(!isOtherPlatform || formData.customPlatform) &&
						!formData.isReviewsFetched &&
						"Ready to fetch reviews! Click the 'Fetch Reviews' button"}
					{formData.isReviewsFetched &&
						"Great! Reviews have been fetched and will be used for your social proof"}
				</p>
			</div>
		</div>
	);
};

export default ReviewsFormStep;
