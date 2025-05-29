import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { RiDragMove2Line } from "react-icons/ri";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LuLayoutTemplate, LuPlus, LuCode2 } from "react-icons/lu";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import {
	Collapsible,
	CollapsibleTrigger,
	CollapsibleContent,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StepsConfigDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	elements: Array<{
		id: string;
		type: string;
		label: string;
		stepNumber?: number;
	}>;
	trackingPixels?: { [key: string]: string };
	onSaveSteps: (
		stepConfig: { [key: string]: number },
		trackingPixels: { [key: string]: string }
	) => void;
}

const FIELDS_PER_STEP = 2;

export function StepsConfigDialog({
	open,
	onOpenChange,
	elements,
	trackingPixels = {},
	onSaveSteps,
}: StepsConfigDialogProps) {
	const [steps, setSteps] = useState<{ [key: string]: number }>({});
	const [pixelCodes, setPixelCodes] = useState<{ [key: string]: string }>({});
	const [openCollapsibles, setOpenCollapsibles] = useState<{
		[key: number]: boolean;
	}>({});

	// Reset steps when dialog opens or elements change
	useEffect(() => {
		if (open && elements.length > 0) {
			const initialSteps: { [key: string]: number } = {};
			// Organize fields into steps with 2 fields per step
			elements.forEach((element, index) => {
				// If element already has a step number, use it, otherwise calculate new step
				const stepNumber =
					element.stepNumber || Math.floor(index / FIELDS_PER_STEP) + 1;
				initialSteps[element.id] = stepNumber;
			});
			setSteps(initialSteps);

			// Initialize pixel codes from props
			setPixelCodes(trackingPixels || {});

			// Reset all collapsible states
			const initialCollapsibles: { [key: number]: boolean } = {};
			for (let i = 1; i <= Math.max(...Object.values(initialSteps), 1); i++) {
				initialCollapsibles[i] = false;
			}
			setOpenCollapsibles(initialCollapsibles);
		}
	}, [open, elements, trackingPixels]);

	const maxStep = Math.max(
		...(Object.values(steps).length > 0 ? Object.values(steps) : [1])
	);

	const handleAddStep = () => {
		// Find the last step that has more than FIELDS_PER_STEP fields
		const stepCounts = new Map<number, number>();
		Object.values(steps).forEach((step) => {
			stepCounts.set(step, (stepCounts.get(step) || 0) + 1);
		});

		let stepToSplit = -1;
		for (let i = 1; i <= maxStep; i++) {
			if ((stepCounts.get(i) || 0) > FIELDS_PER_STEP) {
				stepToSplit = i;
				break;
			}
		}

		if (stepToSplit > 0) {
			// Move excess fields to new step
			const fieldsInStep = elements.filter(
				(element) => steps[element.id] === stepToSplit
			);
			const fieldsToMove = fieldsInStep.slice(FIELDS_PER_STEP);

			const newSteps = { ...steps };
			fieldsToMove.forEach((field) => {
				newSteps[field.id] = maxStep + 1;
			});
			setSteps(newSteps);
		} else {
			// If no step has excess fields, move last field to new step
			const lastElementId = elements[elements.length - 1]?.id;
			if (lastElementId) {
				setSteps((prev) => ({
					...prev,
					[lastElementId]: maxStep + 1,
				}));
			}
		}
	};

	const handleSave = () => {
		// Ensure all elements have a step number
		const finalSteps = { ...steps };
		elements.forEach((element) => {
			if (!finalSteps[element.id]) {
				finalSteps[element.id] = 1;
			}
		});
		onSaveSteps(finalSteps, pixelCodes);
		onOpenChange(false);
	};

	const handlePixelCodeChange = (stepNumber: number, code: string) => {
		setPixelCodes((prev) => ({
			...prev,
			[stepNumber.toString()]: code,
		}));
	};

	const onDragEnd = (result: any) => {
		if (!result.destination || !result.draggableId) return;

		const { draggableId, destination } = result;
		const targetStep = parseInt(destination.droppableId);

		setSteps((prev) => {
			const newSteps = {
				...prev,
				[draggableId]: targetStep,
			};
			return newSteps;
		});
	};

	const toggleCollapsible = (stepNum: number) => {
		setOpenCollapsibles((prev) => {
			// Create a new state object with all collapsibles closed
			const newState: { [key: number]: boolean } = {};

			// Then only toggle the one that was clicked
			newState[stepNum] = !prev[stepNum];

			return newState;
		});
	};

	// If no elements, show a message
	if (elements.length === 0) {
		return (
			<Dialog open={open} onOpenChange={onOpenChange}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Configure Form Steps</DialogTitle>
						<DialogDescription>
							Add some form elements first to configure steps.
						</DialogDescription>
					</DialogHeader>
					<div className="flex justify-end">
						<Button variant="outline" onClick={() => onOpenChange(false)}>
							Close
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		);
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-5xl">
				<DialogHeader>
					<div className="flex items-center gap-2 text-primary mb-2">
						<LuLayoutTemplate className="w-5 h-5" />
						<DialogTitle>Configure Form Steps</DialogTitle>
					</div>
					<DialogDescription className="text-base">
						Break your form into multiple steps to improve user experience and
						completion rates. Drag and drop form elements between steps to
						organize them. Add tracking pixel code for each step.
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-4">
							<div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-md">
								<LuLayoutTemplate className="w-4 h-4" />
								<span className="font-medium">{maxStep} Steps</span>
							</div>
							<p className="text-sm text-muted-foreground">
								{elements.length} Total Fields
							</p>
						</div>
						<Button onClick={handleAddStep} size="sm" className="gap-1">
							<LuPlus className="w-4 h-4" />
							Add Step
						</Button>
					</div>

					<ScrollArea className="h-[550px] pr-4">
						<div className="grid grid-cols-3 gap-6">
							<DragDropContext onDragEnd={onDragEnd}>
								{Array.from({ length: maxStep }, (_, i) => i + 1).map(
									(stepNum) => (
										<Droppable key={stepNum} droppableId={stepNum.toString()}>
											{(provided, snapshot) => (
												<div
													ref={provided.innerRef}
													{...provided.droppableProps}
													className={cn(
														"border rounded-lg overflow-hidden transition-colors",
														snapshot.isDraggingOver &&
															"border-primary/50 bg-primary/5"
													)}
												>
													<div className="p-3 border-b bg-muted/40">
														<div className="flex items-center justify-between">
															<Label className="font-medium flex items-center gap-2">
																Step {stepNum}
																<span className="text-xs px-2 py-0.5 rounded-full bg-background">
																	{
																		elements.filter(
																			(e) => steps[e.id] === stepNum
																		).length
																	}{" "}
																	fields
																</span>
															</Label>
														</div>
													</div>
													<div className="p-3 space-y-2 min-h-[150px]">
														{elements
															.filter(
																(element) => steps[element.id] === stepNum
															)
															.map((element, index) => (
																<Draggable
																	key={element.id}
																	draggableId={element.id}
																	index={index}
																>
																	{(provided, snapshot) => (
																		<div
																			ref={provided.innerRef}
																			{...provided.draggableProps}
																			{...provided.dragHandleProps}
																			className={cn(
																				"flex items-center gap-2 p-2.5 bg-background rounded-md border transition-colors",
																				snapshot.isDragging &&
																					"border-primary/50 bg-primary/5",
																				!snapshot.isDragging &&
																					"hover:border-primary/30"
																			)}
																		>
																			<RiDragMove2Line className="w-4 h-4 text-muted-foreground shrink-0" />
																			<span className="text-sm truncate">
																				{element.label}
																			</span>
																		</div>
																	)}
																</Draggable>
															))}
														{provided.placeholder}
													</div>

													<div className="p-3 border-t bg-muted/40">
														<div className="flex flex-col gap-2">
															<Collapsible
																open={openCollapsibles[stepNum] || false}
																onOpenChange={() => toggleCollapsible(stepNum)}
																className="w-full"
															>
																<CollapsibleTrigger asChild>
																	<div className="flex items-center justify-between cursor-pointer hover:bg-muted p-1.5 rounded">
																		<div className="flex items-center gap-2 text-sm font-medium">
																			<LuCode2 className="w-4 h-4 text-primary" />
																			<Label className="cursor-pointer">
																				Tracking Pixel
																			</Label>
																			{pixelCodes[stepNum.toString()] && (
																				<Badge
																					variant="outline"
																					className="text-xs"
																				>
																					Active
																				</Badge>
																			)}
																		</div>
																		<ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 data-[state=open]:rotate-180" />
																	</div>
																</CollapsibleTrigger>
																<CollapsibleContent className="pt-2">
																	<div className="flex flex-col gap-1.5">
																		<Textarea
																			placeholder="Paste tracking code here..."
																			className="text-xs font-mono min-h-[120px] resize-y h-auto"
																			value={
																				pixelCodes[stepNum.toString()] || ""
																			}
																			onChange={(e) =>
																				handlePixelCodeChange(
																					stepNum,
																					e.target.value
																				)
																			}
																		/>
																		<p className="text-xs text-muted-foreground">
																			This code loads when users view step{" "}
																			{stepNum}
																		</p>
																	</div>
																</CollapsibleContent>
															</Collapsible>
														</div>
													</div>
												</div>
											)}
										</Droppable>
									)
								)}
							</DragDropContext>
						</div>

						{/* Confirmation Tracking Pixel Section */}
						<div className="mt-6 p-4 border rounded-lg bg-green-50 dark:bg-green-950/20">
							<div className="flex items-center gap-2 mb-3">
								<div className="w-6 h-6 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center">
									<svg
										className="w-3 h-3 text-green-600 dark:text-green-400"
										fill="currentColor"
										viewBox="0 0 20 20"
									>
										<path
											fillRule="evenodd"
											d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
											clipRule="evenodd"
										/>
									</svg>
								</div>
								<h3 className="font-medium text-sm text-green-900 dark:text-green-100">
									Confirmation Tracking Pixel
								</h3>
							</div>
							<p className="text-xs text-green-700 dark:text-green-300 mb-3">
								This tracking code executes when the form is successfully
								submitted. Configure this in the main form settings.
							</p>
							<div className="bg-green-100 dark:bg-green-900/40 p-2 rounded text-xs text-green-700 dark:text-green-300">
								💡 Tip: Use confirmation tracking pixels for conversion
								tracking, analytics events, or marketing pixels that should fire
								on successful form submissions.
							</div>
						</div>
					</ScrollArea>

					<div className="flex justify-end gap-2">
						<Button variant="outline" onClick={() => onOpenChange(false)}>
							Cancel
						</Button>
						<Button onClick={handleSave}>Save Configuration</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
