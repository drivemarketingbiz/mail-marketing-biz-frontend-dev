import { UseFormReturn } from "react-hook-form";
import {
	FormField,
	FormItem,
	FormLabel,
	FormControl,
	FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { linkedinFormSchema } from "./linkedinForm";
import { z } from "zod";

interface BulkLinksFormProps {
	form: UseFormReturn<z.infer<typeof linkedinFormSchema>>;
}

export function BulkLinksForm({ form }: BulkLinksFormProps) {
	return (
		<FormField
			control={form.control}
			name="linkedinUrls"
			render={({ field }) => (
				<FormItem>
					<FormLabel>LinkedIn Profile URLs</FormLabel>
					<FormControl>
						<Textarea
							placeholder="https://linkedin.com/in/profile1, https://linkedin.com/in/profile2"
							className="min-h-[150px]"
							{...field}
						/>
					</FormControl>
					<p className="text-sm text-muted-foreground mt-2">
						Note: The URLs should be separated by commas.
					</p>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}
