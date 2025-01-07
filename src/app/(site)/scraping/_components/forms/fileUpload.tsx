import { UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { IoCloudUploadOutline } from "react-icons/io5";
import { linkedinFormSchema } from "./linkedinForm";
import { z } from "zod";
import { extractUrlsFromCsv } from "../utils/csvProcessor";

interface FileUploadProps {
	form: UseFormReturn<z.infer<typeof linkedinFormSchema>>;
}

export function FileUpload({ form }: FileUploadProps) {
	const handleFileUpload = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (file) {
			try {
				const urls = await extractUrlsFromCsv(file);
				form.setValue("csvFile", file);
				form.setValue("linkedinUrls", urls.join("\n"));
			} catch (error) {
				form.setError("csvFile", {
					message:
						error instanceof Error
							? error.message
							: "Failed to process CSV file",
				});
			}
		}
	};

	return (
		<FormField
			control={form.control}
			name="csvFile"
			render={({ field: { onChange, ...field } }) => (
				<FormItem>
					<div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center cursor-pointer hover:border-primary transition-colors">
						<Input
							type="file"
							accept=".csv"
							className="hidden"
							id="csv-upload"
							onChange={(e) => {
								handleFileUpload(e);
								onChange(e.target.files?.[0]);
							}}
							{...field}
						/>
						<label htmlFor="csv-upload" className="cursor-pointer">
							<div className="space-y-2">
								<div className="flex justify-center">
									<IoCloudUploadOutline className="h-10 w-10 text-gray-400" />
								</div>
								<div className="text-sm text-muted-foreground">
									Upload a CSV file containing LinkedIn profile URLs
								</div>
							</div>
						</label>
					</div>
					<p className="text-sm text-muted-foreground mt-2">
						Note: The CSV file should have a column named "linkedin_url"
						containing the LinkedIn profile URLs.
					</p>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
