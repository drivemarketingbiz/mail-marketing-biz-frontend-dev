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
import { FiCalendar } from "react-icons/fi";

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
						<div className="p-4 border rounded-md bg-background/50 hover:bg-background/80 transition-colors cursor-pointer">
							<a
								href={element.calendarConfig?.bookingLink}
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-2 text-sm"
							>
								<FiCalendar className="h-4 w-4" />
								<span>
									Schedule {element.calendarConfig?.duration || 30} min meeting
								</span>
							</a>
							{element.calendarConfig?.description && (
								<p className="mt-2 text-sm text-muted-foreground">
									{element.calendarConfig.description}
								</p>
							)}
						</div>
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

					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
						{previewData.elements.map((element) => (
							<div key={element.id}>{renderFormElement(element)}</div>
						))}

						<Button
							type="submit"
							className="w-full mt-8 bg-[var(--theme-primary)] hover:bg-[var(--theme-secondary)] text-white transition-all duration-300"
							disabled={form.formState.isSubmitting}
						>
							{form.formState.isSubmitting ? "Submitting..." : "Submit Form"}
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}
