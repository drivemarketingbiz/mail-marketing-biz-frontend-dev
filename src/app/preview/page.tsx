"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, CalendarDays, Clock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/components/ui/use-toast";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatPhoneNumber } from "@/lib/utils";

interface PreviewData {
	name: string;
	elements: Array<{
		id: string;
		type: "text" | "phone" | "multipleChoice" | "calendar";
		label: string;
		required: boolean;
		options?: string[];
		placeholder?: string;
		calendarConfig?: {
			bookingLink: string;
			duration: number;
			description?: string;
			bufferTime?: number;
		};
	}>;
	theme: {
		colors: {
			primary: string;
			secondary: string;
		};
	};
}

// Define form data type
interface FormData {
	[key: string]: string | boolean;
}

export default function PreviewPage() {
	const [previewData, setPreviewData] = useState<PreviewData | null>(null);
	const [currentStep, setCurrentStep] = useState(0);
	const { toast } = useToast();

	const createFormSchema = (elements: PreviewData["elements"]) => {
		const schemaFields: { [key: string]: z.ZodType<any> } = {};
		elements.forEach((element) => {
			if (element.type === "phone") {
				schemaFields[element.id] = element.required
					? z
							.string()
							.regex(/^\(\d{3}\) \d{3}-\d{4}$/, "Invalid phone number format")
					: z
							.string()
							.regex(/^\(\d{3}\) \d{3}-\d{4}$/, "Invalid phone number format")
							.optional();
			} else {
				schemaFields[element.id] = element.required
					? z.string().min(1, `${element.label} is required`)
					: z.string().optional();
			}
		});
		return z.object(schemaFields);
	};

	const form = useForm<FormData>({
		resolver: zodResolver(createFormSchema(previewData?.elements || [])),
	});

	useEffect(() => {
		const data = localStorage.getItem("formPreview");
		if (data) {
			const parsedData = JSON.parse(data);
			setPreviewData(parsedData);
		}
	}, [form]);

	useEffect(() => {
		if (previewData?.theme) {
			const root = document.documentElement;
			root.style.setProperty(
				"--theme-primary",
				previewData.theme.colors.primary
			);
			root.style.setProperty(
				"--theme-secondary",
				previewData.theme.colors.secondary
			);
		}
	}, [previewData?.theme]);

	const onSubmit = async () => {
		try {
			await new Promise((resolve) => setTimeout(resolve, 1500));
			toast({
				title: "Form Submitted",
				description: "Your form has been submitted successfully!",
			});

			// Create an object with all fields set to empty string or false
			const resetValues = previewData?.elements.reduce(
				(acc, element) => ({
					...acc,
					[element.id]: element.type === "multipleChoice" ? "" : "",
				}),
				{} as { [key: string]: string }
			);

			form.reset(resetValues);
		} catch (error) {
			toast({
				title: "Error",
				description: "Something went wrong. Please try again.",
				variant: "destructive",
			});
		}
	};

	const renderFormElement = (element: PreviewData["elements"][0]) => {
		const {
			register,
			formState: { errors },
			setValue,
		} = form;

		switch (element.type) {
			case "text":
				return (
					<div className="space-y-2">
						<Label className="text-sm font-medium">
							{element.label}
							{element.required && (
								<span className="text-destructive ml-1">*</span>
							)}
						</Label>
						<Input
							{...register(element.id)}
							className="bg-white"
							placeholder={
								element.placeholder || `Enter ${element.label.toLowerCase()}`
							}
						/>
						{errors[element.id] && (
							<p className="text-sm text-destructive">
								{(errors[element.id]?.message as string) || "Invalid input"}
							</p>
						)}
					</div>
				);

			case "phone":
				return (
					<div className="space-y-2">
						<Label className="text-sm font-medium">
							{element.label}
							{element.required && (
								<span className="text-destructive ml-1">*</span>
							)}
						</Label>
						<Input
							{...register(element.id)}
							className="bg-white"
							placeholder={element.placeholder || "(555) 000-0000"}
							type="tel"
							onChange={(e) => {
								const formatted = formatPhoneNumber(e.target.value);
								setValue(element.id, formatted);
							}}
						/>
						{errors[element.id] && (
							<p className="text-sm text-destructive">
								{errors[element.id]?.message as string}
							</p>
						)}
					</div>
				);

			case "multipleChoice":
				return (
					<div className="space-y-3">
						<Label className="text-sm font-medium">
							{element.label}
							{element.required && (
								<span className="text-destructive ml-1">*</span>
							)}
						</Label>
						<RadioGroup
							onValueChange={(value) => form.setValue(element.id, value)}
							value={form.watch(element.id) as string}
						>
							{element.options?.map((option: string, i: number) => (
								<div key={i} className="flex items-center space-x-2">
									<RadioGroupItem value={option} />
									<Label className="text-sm">{option}</Label>
								</div>
							))}
						</RadioGroup>
						{errors[element.id] && (
							<p className="text-sm text-destructive">
								{errors[element.id]?.message as string}
							</p>
						)}
					</div>
				);

			case "calendar":
				return (
					<div className="space-y-2">
						<Label className="text-sm font-medium">
							{element.label}
							{element.required && (
								<span className="text-destructive ml-1">*</span>
							)}
						</Label>
						<a
							href={element.calendarConfig?.bookingLink}
							target="_blank"
							rel="noopener noreferrer"
							className="block"
						>
							<div className="group p-6 border rounded-xl bg-background/50 hover:bg-background/80 transition-all duration-200 cursor-pointer">
								<div className="flex flex-col gap-4">
									<div className="flex items-start gap-4">
										<div className="h-12 w-12 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors flex items-center justify-center">
											<CalendarDays className="h-6 w-6 text-primary" />
										</div>
										<div className="space-y-2 flex-1">
											<div className="flex items-center justify-between">
												<h4 className="font-medium text-lg">
													Schedule a Meeting
												</h4>
												<ArrowRight className="h-5 w-5 text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
											</div>
											<div className="flex items-center gap-4 text-muted-foreground">
												<div className="flex items-center gap-1.5">
													<Clock className="h-4 w-4" />
													<span>
														{element.calendarConfig?.duration || 30} min
													</span>
												</div>
												{element.calendarConfig?.bufferTime && (
													<div className="text-sm">
														({element.calendarConfig.bufferTime} min buffer)
													</div>
												)}
											</div>
										</div>
									</div>

									{element.calendarConfig?.description && (
										<div className="border-t pt-3">
											<p className="text-sm text-muted-foreground">
												{element.calendarConfig.description}
											</p>
										</div>
									)}
								</div>
							</div>
						</a>
						{errors[element.id] && (
							<p className="text-sm text-destructive">
								{errors[element.id]?.message as string}
							</p>
						)}
					</div>
				);

			default:
				return null;
		}
	};

	const totalSteps = previewData?.elements
		? Math.ceil(previewData.elements.length / 2)
		: 1;

	const getCurrentStepElements = () => {
		if (!previewData?.elements) return [];
		const startIndex = currentStep * 2;
		return previewData.elements.slice(startIndex, startIndex + 2);
	};

	const handleNext = async () => {
		const currentElements = getCurrentStepElements();
		const currentElementIds = currentElements.map((el) => el.id);

		// Trigger validation for current step fields
		const isValid = await form.trigger(currentElementIds);

		if (!isValid) {
			return;
		}

		const currentStepData: { [key: string]: any } = {};
		currentElementIds.forEach((id) => {
			currentStepData[id] = form.getValues(id);
		});

		if (currentStep === totalSteps - 1) {
			await onSubmit();
		} else {
			setCurrentStep((prev) => prev + 1);
		}
	};

	const handleBack = () => {
		setCurrentStep((prev) => Math.max(0, prev - 1));
	};

	if (!previewData) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-muted/10">
				<p>No preview data available</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-zinc-50">
			<div className="fixed top-0 left-0 right-0 bg-primary/10 border-b p-2 backdrop-blur-sm">
				<div className="max-w-screen-lg mx-auto flex items-center justify-center gap-2 text-sm text-primary">
					<AlertCircle className="h-4 w-4" />
					<p>
						This is a preview of how your form will appear when embedded on your
						website
					</p>
				</div>
			</div>

			<div className="min-h-screen flex items-center justify-center p-6 pt-16">
				<div className="w-full max-w-[500px] bg-white border border-zinc-200 rounded-lg p-8 shadow-sm">
					<div className="mb-8">
						<h2 className="text-2xl font-semibold text-zinc-900">
							{previewData.name || "Untitled Form"}
						</h2>
						<div className="mt-2 h-1 w-20 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]" />
					</div>

					{/* Progress indicator */}
					<div className="mb-6">
						<div className="flex items-center justify-between mb-2">
							<span className="text-sm font-medium text-zinc-600">
								Step {currentStep + 1} of {totalSteps}
							</span>
							<span className="text-sm text-zinc-500">
								{Math.round(((currentStep + 1) / totalSteps) * 100)}% Complete
							</span>
						</div>
						<div className="w-full bg-zinc-100 rounded-full h-1">
							<div
								className="h-1 rounded-full transition-all duration-300 bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)]"
								style={{
									width: `${((currentStep + 1) / totalSteps) * 100}%`,
								}}
							/>
						</div>
					</div>

					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						{/* Form elements for current step */}
						<div className="space-y-6">
							{getCurrentStepElements().map((element) => (
								<div key={element.id}>{renderFormElement(element)}</div>
							))}
						</div>

						{/* Navigation buttons */}
						<div className="flex justify-between gap-4 pt-4">
							<Button
								type="button"
								variant="outline"
								onClick={handleBack}
								disabled={currentStep === 0}
								className="flex-1"
							>
								Back
							</Button>
							<Button
								type="button"
								onClick={handleNext}
								className="flex-1 bg-[var(--theme-primary)] hover:bg-[var(--theme-secondary)] text-white transition-all duration-300"
							>
								{currentStep === totalSteps - 1
									? form.formState.isSubmitting
										? "Submitting..."
										: "Submit Form"
									: "Next"}
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
