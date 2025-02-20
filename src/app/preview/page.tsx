"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/components/ui/use-toast";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatPhoneNumber } from "@/lib/utils";
import { BookingCalendar } from "@/components/booking-calendar";
import { format } from "date-fns";

interface PreviewData {
	name: string;
	elements: Array<{
		id: string;
		type: "text" | "email" | "phone" | "multipleChoice" | "calendar";
		label: string;
		required: boolean;
		options?: string[];
		placeholder?: string;
		stepNumber?: number;
		calendarConfig?: {
			duration: number;
			description: string;
			availableDays: number[];
			availableHours: {
				start: string;
				end: string;
			};
			selectedDateTime?: string;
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
	const [currentStep, setCurrentStep] = useState(1);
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
			} else if (element.type === "calendar") {
				schemaFields[element.id] = element.required
					? z.string().refine((value) => {
							const date = new Date(value);
							return !isNaN(date.getTime());
					  }, "Please select a valid date and time")
					: z.string().optional();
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
	}, []);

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
			const formData = form.getValues();

			// Transform the form data to include calendar metadata
			const submissionData = Object.entries(formData).reduce(
				(acc, [key, value]) => {
					const element = previewData?.elements.find((e) => e.id === key);
					if (element?.type === "calendar") {
						const selectedDate = new Date(value as string);
						acc[key] = {
							selectedDateTime: value,
							settings: {
								duration: element.calendarConfig?.duration,
								description: element.calendarConfig?.description,
								availableDays: element.calendarConfig?.availableDays,
								availableHours: element.calendarConfig?.availableHours,
							},
							formattedDate: {
								date: format(selectedDate, "yyyy-MM-dd"),
								time: format(selectedDate, "HH:mm"),
								timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
								dayOfWeek: format(selectedDate, "EEEE"),
								formattedString: format(selectedDate, "PPP 'at' h:mm a"),
							},
						};
					} else {
						acc[key] = value;
					}
					return acc;
				},
				{} as Record<string, any>
			);

			// Add total steps and current step to submission data
			submissionData._formMetadata = {
				totalSteps: maxStep,
				elementSteps: previewData?.elements.reduce((acc, element) => {
					acc[element.id] = element.stepNumber || 1;
					return acc;
				}, {} as Record<string, number>),
			};

			console.log("Form submission:", submissionData);

			await new Promise((resolve) => setTimeout(resolve, 1500));

			toast({
				title: "Form Submitted",
				description: "Your form has been submitted successfully!",
			});

			const resetValues = previewData?.elements.reduce(
				(acc, element) => ({
					...acc,
					[element.id]: "",
				}),
				{} as { [key: string]: string }
			);

			form.reset(resetValues);
			setCurrentStep(1);
		} catch (error) {
			console.error("Form submission error:", error);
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

			case "email":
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
							type="email"
							className="bg-white"
							placeholder={element.placeholder || "your@email.com"}
						/>
						{errors[element.id] && (
							<p className="text-sm text-destructive">
								{(errors[element.id]?.message as string) || "Invalid email"}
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
						<div onClick={(e) => e.stopPropagation()}>
							<BookingCalendar
								config={{
									duration: element.calendarConfig?.duration || 30,
									availableDays: element.calendarConfig?.availableDays || [
										1, 2, 3, 4, 5,
									],
									availableHours: element.calendarConfig?.availableHours || {
										start: "09:00",
										end: "17:00",
									},
								}}
								onSelect={(date) => {
									form.setValue(element.id, date.toISOString(), {
										shouldValidate: true,
										shouldDirty: true,
										shouldTouch: true,
									});
								}}
							/>
						</div>
						{form.getValues(element.id) && (
							<p className="text-sm text-muted-foreground">
								Selected:{" "}
								{format(
									new Date(form.getValues(element.id) as string),
									"PPP 'at' h:mm a"
								)}
							</p>
						)}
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

	const maxStep = Math.max(
		...(previewData?.elements.map((e) => e.stepNumber || 1) || [1])
	);

	const getCurrentStepElements = () => {
		return (
			previewData?.elements.filter(
				(element) => (element.stepNumber || 1) === currentStep
			) || []
		);
	};

	const handleNext = async () => {
		const currentElements = getCurrentStepElements();
		const currentElementIds = currentElements.map((e) => e.id);

		const result = await form.trigger(currentElementIds);
		if (!result) {
			return;
		}

		if (currentStep < maxStep) {
			setCurrentStep((prev) => prev + 1);
		} else {
			await form.handleSubmit(onSubmit)();
		}
	};

	const handleBack = () => {
		if (currentStep > 1) {
			setCurrentStep((prev) => prev - 1);
		}
	};

	if (!previewData) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="flex items-center gap-2 text-muted-foreground">
					<AlertCircle className="w-4 h-4" />
					<p>No preview data available</p>
				</div>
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
					{maxStep > 1 && (
						<div className="mb-6 flex justify-center">
							<div className="flex items-center gap-2">
								{Array.from({ length: maxStep }).map((_, index) => (
									<div
										key={index}
										className={`h-2 w-2 rounded-full transition-all duration-300 ${
											index + 1 === currentStep
												? "bg-[var(--theme-primary)]"
												: index + 1 < currentStep
												? "bg-[var(--theme-secondary)]"
												: "bg-zinc-200"
										}`}
									/>
								))}
							</div>
						</div>
					)}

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
								disabled={currentStep === 1}
								className="flex-1"
							>
								Back
							</Button>
							<Button
								type="button"
								onClick={handleNext}
								className="flex-1 bg-[var(--theme-primary)] hover:bg-[var(--theme-secondary)] text-white transition-all duration-300"
							>
								{currentStep === maxStep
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
