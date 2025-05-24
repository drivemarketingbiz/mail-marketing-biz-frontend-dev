"use client";

import { useState } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertCircle, CheckCircle, Info, X } from "lucide-react";

export default function ComponentsShowcase() {
	const [checked, setChecked] = useState(false);
	const [radioValue, setRadioValue] = useState("option1");
	const [switchValue, setSwitchValue] = useState(false);
	const [progress] = useState(65);

	return (
		<div className="space-y-8">
			{/* Buttons */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Buttons</CardTitle>
					<CardDescription>Different button variants and sizes</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{/* Button Variants */}
						<div>
							<h4 className="font-medium mb-3">Variants</h4>
							<div className="flex flex-wrap gap-3">
								<Button variant="default">Default</Button>
								<Button variant="secondary">Secondary</Button>
								<Button variant="destructive">Destructive</Button>
								<Button variant="outline">Outline</Button>
								<Button variant="ghost">Ghost</Button>
								<Button variant="link">Link</Button>
							</div>
						</div>

						{/* Button Sizes */}
						<div>
							<h4 className="font-medium mb-3">Sizes</h4>
							<div className="flex flex-wrap items-center gap-3">
								<Button size="sm">Small</Button>
								<Button size="default">Default</Button>
								<Button size="lg">Large</Button>
								<Button size="icon">
									<X className="h-4 w-4" />
								</Button>
							</div>
						</div>

						{/* Button States */}
						<div>
							<h4 className="font-medium mb-3">States</h4>
							<div className="flex flex-wrap gap-3">
								<Button>Normal</Button>
								<Button disabled>Disabled</Button>
								<Button loading>Loading</Button>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Form Components */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Form Components</CardTitle>
					<CardDescription>
						Input fields, selects, and form controls
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{/* Input Fields */}
						<div className="space-y-4">
							<div>
								<Label htmlFor="email">Email</Label>
								<Input id="email" type="email" placeholder="Enter your email" />
							</div>
							<div>
								<Label htmlFor="message">Message</Label>
								<Textarea
									id="message"
									placeholder="Type your message here"
									rows={3}
								/>
							</div>
						</div>

						{/* Select */}
						<div>
							<Label>Select Option</Label>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Choose an option" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="option1">Option 1</SelectItem>
									<SelectItem value="option2">Option 2</SelectItem>
									<SelectItem value="option3">Option 3</SelectItem>
								</SelectContent>
							</Select>
						</div>

						{/* Checkboxes and Radio */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<Label className="text-base font-medium">Checkbox</Label>
								<div className="flex items-center space-x-2 mt-2">
									<Checkbox
										id="terms"
										checked={checked}
										onCheckedChange={(value) => setChecked(!!value)}
									/>
									<Label htmlFor="terms" className="text-sm">
										I agree to the terms and conditions
									</Label>
								</div>
							</div>

							<div>
								<Label className="text-base font-medium">Radio Group</Label>
								<RadioGroup
									value={radioValue}
									onValueChange={setRadioValue}
									className="mt-2"
								>
									<div className="flex items-center space-x-2">
										<RadioGroupItem value="option1" id="r1" />
										<Label htmlFor="r1">Option 1</Label>
									</div>
									<div className="flex items-center space-x-2">
										<RadioGroupItem value="option2" id="r2" />
										<Label htmlFor="r2">Option 2</Label>
									</div>
								</RadioGroup>
							</div>
						</div>

						{/* Switch */}
						<div className="flex items-center space-x-2">
							<Switch
								id="notifications"
								checked={switchValue}
								onCheckedChange={setSwitchValue}
							/>
							<Label htmlFor="notifications">Enable notifications</Label>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Badges and Progress */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Badges & Progress</CardTitle>
					<CardDescription>Status indicators and progress bars</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{/* Badges */}
						<div>
							<h4 className="font-medium mb-3">Badges</h4>
							<div className="flex flex-wrap gap-2">
								<Badge variant="default">Default</Badge>
								<Badge variant="secondary">Secondary</Badge>
								<Badge variant="destructive">Destructive</Badge>
								<Badge variant="outline">Outline</Badge>
							</div>
						</div>

						{/* Progress */}
						<div>
							<h4 className="font-medium mb-3">Progress</h4>
							<div className="space-y-2">
								<div className="flex justify-between text-sm">
									<span>Progress</span>
									<span>{progress}%</span>
								</div>
								<Progress value={progress} className="h-2" />
							</div>
						</div>

						{/* Separator */}
						<div>
							<h4 className="font-medium mb-3">Separator</h4>
							<div className="space-y-2">
								<p className="text-sm">Content above separator</p>
								<Separator />
								<p className="text-sm">Content below separator</p>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Alerts and Feedback */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Alerts & Feedback</CardTitle>
					<CardDescription>
						Alert messages and user feedback components
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						<Alert>
							<Info className="h-4 w-4" />
							<AlertTitle>Info</AlertTitle>
							<AlertDescription>
								This is an informational alert message.
							</AlertDescription>
						</Alert>

						<Alert variant="destructive">
							<AlertCircle className="h-4 w-4" />
							<AlertTitle>Error</AlertTitle>
							<AlertDescription>
								This is an error alert message.
							</AlertDescription>
						</Alert>

						<Alert className="border-green-200 bg-green-50 text-green-800">
							<CheckCircle className="h-4 w-4" />
							<AlertTitle>Success</AlertTitle>
							<AlertDescription>
								This is a success alert message.
							</AlertDescription>
						</Alert>
					</div>
				</CardContent>
			</Card>

			{/* Avatar and Tooltip */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Avatar & Tooltip</CardTitle>
					<CardDescription>
						User avatars and tooltip interactions
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-6">
						{/* Avatar */}
						<div>
							<h4 className="font-medium mb-3">Avatar</h4>
							<div className="flex gap-4 items-center">
								<Avatar className="h-8 w-8">
									<AvatarImage
										src="https://github.com/shadcn.png"
										alt="Avatar"
									/>
									<AvatarFallback>CN</AvatarFallback>
								</Avatar>
								<Avatar className="h-10 w-10">
									<AvatarImage
										src="https://github.com/shadcn.png"
										alt="Avatar"
									/>
									<AvatarFallback>CN</AvatarFallback>
								</Avatar>
								<Avatar className="h-12 w-12">
									<AvatarImage
										src="https://github.com/shadcn.png"
										alt="Avatar"
									/>
									<AvatarFallback>CN</AvatarFallback>
								</Avatar>
							</div>
						</div>

						{/* Tooltip */}
						<div>
							<h4 className="font-medium mb-3">Tooltip</h4>
							<TooltipProvider>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button variant="outline">Hover me</Button>
									</TooltipTrigger>
									<TooltipContent>
										<p>This is a tooltip</p>
									</TooltipContent>
								</Tooltip>
							</TooltipProvider>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
