import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronLeft } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import GoogleCalendarSyncButton from "./googleCalendarSyncButton";
import OutlookCalendarSyncButton from "./outlookCalendarSyncButton";

export type ElementType = {
	id: string;
	type: "text" | "email" | "multipleChoice" | "phone" | "calendar" | "address";
	label: string;
	required: boolean;
	placeholder?: string;
	options?: string[];
	isLink?: boolean;
	linkTarget?: string;
	linkUrl?: string;
	addressConfig?: {
		showStreet2?: boolean;
		requireState?: boolean;
		requireZip?: boolean;
		requireCountry?: boolean;
	};
	calendarConfig?: {
		duration: number;
		description: string;
		availableDays: number[];
		availableHours: {
			start: string;
			end: string;
		};
		locationType?: "google" | "zoom" | "phone" | "none";
		locationValue?: string;
	};
};

interface ElementPropertiesProps {
	element: ElementType;
	onUpdate: (id: string, updates: Partial<ElementType>) => void;
	onDelete: (id: string) => void;
	onBack: () => void;
}

export function ElementProperties({
	element,
	onUpdate,
	onDelete,
	onBack,
}: ElementPropertiesProps) {
	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between border-b -mt-4 -mx-4 p-4 bg-background sticky top-0">
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="sm"
						onClick={onBack}
						className="h-8 px-2"
					>
						<ChevronLeft className="h-4 w-4" />
					</Button>
					<div>
						<h4 className="text-sm font-medium">Edit Element</h4>
						<p className="text-xs text-muted-foreground">{element.type}</p>
					</div>
				</div>
				<Button
					variant="ghost"
					size="sm"
					onClick={() => onDelete(element.id)}
					className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
				>
					<Trash2 className="h-4 w-4" />
				</Button>
			</div>

			<div className="space-y-6 px-4">
				<div className="space-y-2">
					<Label className="text-sm font-medium">Field Label</Label>
					<Input
						value={element.label}
						onChange={(e) => onUpdate(element.id, { label: e.target.value })}
						className="bg-background transition-colors"
						placeholder="Enter field label"
					/>
				</div>

				<div className="space-y-2">
					<Label className="text-sm font-medium">Placeholder Text</Label>
					<Input
						value={element.placeholder || ""}
						onChange={(e) =>
							onUpdate(element.id, { placeholder: e.target.value })
						}
						className="bg-background transition-colors"
						placeholder="Enter placeholder text"
					/>
				</div>

				{element.type === "text" && (
					<div className="space-y-4">
						<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
							<div className="space-y-0.5">
								<Label className="text-sm font-medium cursor-pointer">
									Make Field a Link
								</Label>
								<p className="text-sm text-muted-foreground">
									Convert this text field into a clickable link
								</p>
							</div>
							<Switch
								checked={element.isLink}
								onCheckedChange={(checked) =>
									onUpdate(element.id, {
										isLink: checked,
										linkTarget: checked
											? element.linkTarget || "_blank"
											: undefined,
										linkUrl: checked ? element.linkUrl || "" : undefined,
										required: checked ? false : element.required,
									})
								}
							/>
						</div>

						{!element.isLink && (
							<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
								<div className="space-y-0.5">
									<Label className="text-sm font-medium cursor-pointer">
										Required Field
									</Label>
									<p className="text-sm text-muted-foreground">
										Make this field mandatory
									</p>
								</div>
								<Switch
									checked={element.required}
									onCheckedChange={(checked) =>
										onUpdate(element.id, { required: checked })
									}
								/>
							</div>
						)}

						{element.isLink && (
							<>
								<div className="space-y-2">
									<Label className="text-sm font-medium">Link URL</Label>
									<Input
										type="url"
										value={element.linkUrl || ""}
										onChange={(e) =>
											onUpdate(element.id, { linkUrl: e.target.value })
										}
										className="bg-background transition-colors"
										placeholder="https://example.com"
									/>
									<p className="text-xs text-muted-foreground">
										Enter the URL where this link should direct to
									</p>
								</div>

								<div className="space-y-2">
									<Label className="text-sm font-medium">Link Target</Label>
									<Select
										value={element.linkTarget || "_blank"}
										onValueChange={(value) =>
											onUpdate(element.id, { linkTarget: value })
										}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select target behavior" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="_blank">New Tab (_blank)</SelectItem>
											<SelectItem value="_self">Same Tab (_self)</SelectItem>
										</SelectContent>
									</Select>
									<p className="text-xs text-muted-foreground">
										Choose how the link should open when clicked
									</p>
								</div>
							</>
						)}
					</div>
				)}

				{element.type === "calendar" ? (
					<div className="space-y-4">
						<div className="space-y-2">
							<Label className="text-sm font-medium">Meeting Duration</Label>
							<Select
								value={element.calendarConfig?.duration?.toString() || "30"}
								onValueChange={(value) =>
									onUpdate(element.id, {
										calendarConfig: {
											duration: parseInt(value),
											description: element.calendarConfig?.description || "",
											availableDays: element.calendarConfig?.availableDays || [
												1, 2, 3, 4, 5,
											],
											availableHours: element.calendarConfig
												?.availableHours || {
												start: "09:00",
												end: "17:00",
											},
											locationType: element.calendarConfig?.locationType,
											locationValue: element.calendarConfig?.locationValue,
										},
									})
								}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select duration" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="15">15 minutes</SelectItem>
									<SelectItem value="30">30 minutes</SelectItem>
									<SelectItem value="45">45 minutes</SelectItem>
									<SelectItem value="60">1 hour</SelectItem>
								</SelectContent>
							</Select>
							<p className="text-xs text-muted-foreground mt-1">
								All times and scheduling will use your timezone setting from
								your account settings.
							</p>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">Available Days</Label>
							<div className="flex flex-wrap gap-2">
								{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
									(day, index) => {
										const availableDays = element.calendarConfig
											?.availableDays || [1, 2, 3, 4, 5];
										return (
											<Button
												key={day}
												type="button"
												variant={
													availableDays.includes(index) ? "default" : "outline"
												}
												onClick={() => {
													const newDays = availableDays.includes(index)
														? availableDays.filter((d) => d !== index)
														: [...availableDays, index];
													onUpdate(element.id, {
														calendarConfig: {
															duration: element.calendarConfig?.duration || 30,
															description:
																element.calendarConfig?.description || "",
															availableDays: newDays,
															availableHours: element.calendarConfig
																?.availableHours || {
																start: "09:00",
																end: "17:00",
															},
															locationType:
																element.calendarConfig?.locationType,
															locationValue:
																element.calendarConfig?.locationValue,
														},
													});
												}}
											>
												{day}
											</Button>
										);
									}
								)}
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label className="text-sm font-medium">Available Hours</Label>
								<div className="flex items-center gap-2">
									<Input
										type="time"
										value={
											element.calendarConfig?.availableHours?.start || "09:00"
										}
										onChange={(e) =>
											onUpdate(element.id, {
												calendarConfig: {
													duration: element.calendarConfig?.duration || 30,
													description:
														element.calendarConfig?.description || "",
													availableDays: element.calendarConfig
														?.availableDays || [1, 2, 3, 4, 5],
													availableHours: {
														start: e.target.value,
														end:
															element.calendarConfig?.availableHours?.end ||
															"17:00",
													},
													locationType: element.calendarConfig?.locationType,
													locationValue: element.calendarConfig?.locationValue,
												},
											})
										}
									/>
									<span>to</span>
									<Input
										type="time"
										value={
											element.calendarConfig?.availableHours?.end || "17:00"
										}
										onChange={(e) =>
											onUpdate(element.id, {
												calendarConfig: {
													duration: element.calendarConfig?.duration || 30,
													description:
														element.calendarConfig?.description || "",
													availableDays: element.calendarConfig
														?.availableDays || [1, 2, 3, 4, 5],
													availableHours: {
														start:
															element.calendarConfig?.availableHours?.start ||
															"09:00",
														end: e.target.value,
													},
													locationType: element.calendarConfig?.locationType,
													locationValue: element.calendarConfig?.locationValue,
												},
											})
										}
									/>
								</div>
							</div>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">Meeting Description</Label>
							<Textarea
								value={element.calendarConfig?.description || ""}
								onChange={(e) =>
									onUpdate(element.id, {
										calendarConfig: {
											duration: element.calendarConfig?.duration || 30,
											description: e.target.value,
											availableDays: element.calendarConfig?.availableDays || [
												1, 2, 3, 4, 5,
											],
											availableHours: element.calendarConfig
												?.availableHours || {
												start: "09:00",
												end: "17:00",
											},
											locationType: element.calendarConfig?.locationType,
											locationValue: element.calendarConfig?.locationValue,
										},
									})
								}
								className="bg-background transition-colors min-h-[100px]"
								placeholder="Enter a description of the meeting"
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">Meeting Location</Label>
							<Select
								value={element.calendarConfig?.locationType || "none"}
								onValueChange={(value) => {
									const locationType = value as
										| "google"
										| "zoom"
										| "phone"
										| "none";
									let locationValue = ""; // Always start with an empty value

									// Auto-generate Google Meet link if Google is selected
									if (locationType === "google") {
										locationValue =
											"https://meet.google.com/" +
											Math.random().toString(36).substring(2, 10);
									} else if (
										locationType !== "none" &&
										element.calendarConfig?.locationType === locationType
									) {
										// Only keep the existing value if the type hasn't changed
										locationValue = element.calendarConfig?.locationValue || "";
									}

									onUpdate(element.id, {
										calendarConfig: {
											duration: element.calendarConfig?.duration || 30,
											description: element.calendarConfig?.description || "",
											availableDays: element.calendarConfig?.availableDays || [
												1, 2, 3, 4, 5,
											],
											availableHours: element.calendarConfig
												?.availableHours || {
												start: "09:00",
												end: "17:00",
											},
											locationType: locationType,
											locationValue: locationValue,
										},
									});
								}}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select location type" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="none">No location</SelectItem>
									<SelectItem value="google">Google Meet</SelectItem>
									<SelectItem value="zoom">Zoom</SelectItem>
									<SelectItem value="phone">Phone</SelectItem>
								</SelectContent>
							</Select>
							<p className="text-xs text-muted-foreground mt-1">
								{element.calendarConfig?.locationType === "google"
									? "Google Meet link will be automatically generated"
									: element.calendarConfig?.locationType === "zoom"
									? "Enter your Zoom meeting link below"
									: element.calendarConfig?.locationType === "phone"
									? "Enter the phone number for the call"
									: "No location will be added to the calendar event"}
							</p>
						</div>

						{element.calendarConfig?.locationType &&
							element.calendarConfig.locationType !== "none" &&
							element.calendarConfig.locationType !== "google" && (
								<div className="space-y-2">
									<Label className="text-sm font-medium">
										{element.calendarConfig.locationType === "zoom"
											? "Zoom Meeting Link"
											: "Phone Number"}
									</Label>
									<Input
										value={element.calendarConfig?.locationValue || ""}
										onChange={(e) =>
											onUpdate(element.id, {
												calendarConfig: {
													duration: element.calendarConfig?.duration || 30,
													description:
														element.calendarConfig?.description || "",
													availableDays: element.calendarConfig
														?.availableDays || [1, 2, 3, 4, 5],
													availableHours: element.calendarConfig
														?.availableHours || {
														start: "09:00",
														end: "17:00",
													},
													locationType: element.calendarConfig?.locationType,
													locationValue: e.target.value,
												},
											})
										}
										className="bg-background transition-colors"
										placeholder={
											element.calendarConfig.locationType === "zoom"
												? "https://zoom.us/j/..."
												: "Enter phone number"
										}
									/>
								</div>
							)}

						{element.calendarConfig?.locationType === "google" && (
							<div className="space-y-2">
								<Label className="text-sm font-medium">Google Meet Link</Label>
								<div className="flex gap-2">
									<Input
										value={element.calendarConfig?.locationValue || ""}
										readOnly
										className="bg-background transition-colors"
									/>
									<Button
										type="button"
										variant="outline"
										onClick={(e) => {
											e.preventDefault();
											const newLink =
												"https://meet.google.com/" +
												Math.random().toString(36).substring(2, 10);
											onUpdate(element.id, {
												calendarConfig: {
													duration: element.calendarConfig?.duration || 30,
													description:
														element.calendarConfig?.description || "",
													availableDays: element.calendarConfig
														?.availableDays || [1, 2, 3, 4, 5],
													availableHours: element.calendarConfig
														?.availableHours || {
														start: "09:00",
														end: "17:00",
													},
													locationType: element.calendarConfig?.locationType,
													locationValue: newLink,
												},
											});
										}}
									>
										Regenerate
									</Button>
								</div>
							</div>
						)}

						<div className="space-y-2">
							<Label className="text-sm font-medium">
								Google Calendar Sync
							</Label>
							<GoogleCalendarSyncButton
								onSync={(availabilitySettings) =>
									onUpdate(element.id, {
										calendarConfig: {
											duration: element.calendarConfig?.duration || 30,
											description: element.calendarConfig?.description || "",
											locationType: element.calendarConfig?.locationType,
											locationValue: element.calendarConfig?.locationValue,
											...availabilitySettings,
										},
									})
								}
							/>
						</div>

						<div className="space-y-2">
							<Label className="text-sm font-medium">
								Outlook Calendar Sync
							</Label>
							<OutlookCalendarSyncButton
								onSync={(availabilitySettings) =>
									onUpdate(element.id, {
										calendarConfig: {
											duration: element.calendarConfig?.duration || 30,
											description: element.calendarConfig?.description || "",
											locationType: element.calendarConfig?.locationType,
											locationValue: element.calendarConfig?.locationValue,
											...availabilitySettings,
										},
									})
								}
							/>
						</div>
					</div>
				) : null}

				{element.type === "multipleChoice" && (
					<div className="space-y-4">
						<Label className="text-sm font-medium">Options</Label>
						<div className="space-y-3">
							{element.options?.map((option: string, index: number) => (
								<div key={index} className="group flex gap-2">
									<Input
										value={option}
										onChange={(e) => {
											const newOptions = [...(element.options || [])];
											newOptions[index] = e.target.value;
											onUpdate(element.id, { options: newOptions });
										}}
										className="bg-background transition-colors"
										placeholder={`Option ${index + 1}`}
									/>
									<Button
										variant="ghost"
										size="icon"
										onClick={() => {
											const newOptions = (element.options || []).filter(
												(_: string, i: number) => i !== index
											);
											onUpdate(element.id, { options: newOptions });
										}}
										className="opacity-0 group-hover:opacity-100 transition-opacity"
									>
										<Trash2 className="h-4 w-4 text-destructive" />
									</Button>
								</div>
							))}
						</div>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								const newOptions = [
									...(element.options || []),
									`Option ${(element.options || []).length + 1}`,
								];
								onUpdate(element.id, { options: newOptions });
							}}
							className="w-full"
						>
							Add Option
						</Button>
					</div>
				)}

				{element.type === "address" && (
					<div className="space-y-4">
						<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
							<div className="space-y-0.5">
								<Label className="text-sm font-medium cursor-pointer">
									Additional Street Line
								</Label>
								<p className="text-sm text-muted-foreground">
									Show a second street address field
								</p>
							</div>
							<Switch
								checked={element.addressConfig?.showStreet2 || false}
								onCheckedChange={(checked) =>
									onUpdate(element.id, {
										addressConfig: {
											...element.addressConfig,
											showStreet2: checked,
										},
									})
								}
							/>
						</div>

						<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
							<div className="space-y-0.5">
								<Label className="text-sm font-medium cursor-pointer">
									Require State/Province
								</Label>
								<p className="text-sm text-muted-foreground">
									Make state/province field required
								</p>
							</div>
							<Switch
								checked={element.addressConfig?.requireState || false}
								onCheckedChange={(checked) =>
									onUpdate(element.id, {
										addressConfig: {
											...element.addressConfig,
											requireState: checked,
										},
									})
								}
							/>
						</div>

						<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
							<div className="space-y-0.5">
								<Label className="text-sm font-medium cursor-pointer">
									Require ZIP/Postal Code
								</Label>
								<p className="text-sm text-muted-foreground">
									Make ZIP/postal code field required
								</p>
							</div>
							<Switch
								checked={element.addressConfig?.requireZip || false}
								onCheckedChange={(checked) =>
									onUpdate(element.id, {
										addressConfig: {
											...element.addressConfig,
											requireZip: checked,
										},
									})
								}
							/>
						</div>

						<div className="flex items-center justify-between p-4 rounded-lg border bg-muted/40">
							<div className="space-y-0.5">
								<Label className="text-sm font-medium cursor-pointer">
									Require Country
								</Label>
								<p className="text-sm text-muted-foreground">
									Show and require country field
								</p>
							</div>
							<Switch
								checked={element.addressConfig?.requireCountry || false}
								onCheckedChange={(checked) =>
									onUpdate(element.id, {
										addressConfig: {
											...element.addressConfig,
											requireCountry: checked,
										},
									})
								}
							/>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
