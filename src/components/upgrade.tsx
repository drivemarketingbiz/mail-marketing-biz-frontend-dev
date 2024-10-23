"use client";

import { FaCrown } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { CheckIcon } from "@radix-ui/react-icons";

const premiumPricing = {
	features: [
		"Unlimited verification jobs",
		"Unlimited users",
		"Unlimited API requests",
	],
};

const Upgrade = () => {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button
					className="flex items-center justify-center gap-2"
					size="sm"
					variant="outline"
				>
					Upgrade
					<FaCrown />
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						Upgrade your account to unlock premium features
					</DialogTitle>
					<DialogDescription>
						<div className="grid w-full grid-cols-1 gap-4 pt-5">
							{premiumPricing?.features.map((feature, index) => (
								<div key={index} className="flex items-center gap-2">
									<CheckIcon className="h-4 w-4 text-primary" />
									<p className="text-sm font-normal text-black">{feature}</p>
								</div>
							))}
						</div>
						<div className="mt-5 flex w-full items-center justify-center">
							<Button className="flex items-center justify-center gap-2">
								Upgrade
								<FaCrown />
							</Button>
						</div>
					</DialogDescription>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
};

export default Upgrade;
