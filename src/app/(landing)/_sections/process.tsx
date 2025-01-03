import { CheckIcon, SearchIcon, SendIcon } from "lucide-react";
import Image from "next/image";
import React from "react";

const Process: React.FC = () => {
	return (
		<div
			className="w-full flex items-center justify-center p-4 sm:p-8"
			id="how-it-works"
		>
			<div className="flex flex-col items-start gap-8 md:gap-12 w-full">
				<div className="w-full flex items-center justify-center flex-col gap-4">
					<h1 className="text-3xl sm:text-4xl font-semibold text-primary leading-tight">
						Reach anyone, anywhere
					</h1>
					<p className="text-sm sm:text-lg text-muted-foreground">
						Collect millions of emails quickly and easily. Save your time and
						effort.
					</p>
				</div>
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 w-full relative">
					{featureList.map((feature) => (
						<FeatureCard key={feature.number} feature={feature} />
					))}
				</div>
			</div>
		</div>
	);
};

export default Process;

interface FeatureCardProps {
	feature: {
		image: string;
		number: string;
		icon: React.ReactNode;
		title: string;
		description: string;
	};
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ feature }) => (
	<div className="w-full bg-secondary overflow-hidden text-primary rounded-2xl border p-6">
		<div className="flex items-center justify-center rounded-xl bg-gradient-to-b from-orange-200 to-orange-400 text-orange-700 w-14 h-14">
			{feature.icon}
		</div>
		<h3 className="text-lg sm:text-2xl font-semibold mt-8 mb-3">
			{feature.title}
		</h3>
		<p className="text-sm sm:text-lg">{feature.description}</p>
	</div>
);

const featureList = [
	{
		image: "/images/process/1.png",
		number: "01",
		icon: <SearchIcon className="w-6 h-6" />,
		title: "Email Collector",
		description:
			"Collect milions of emails from any social media platform. Don't worry about the platform, we got you covered.",
	},
	{
		image: "/images/process/2.png",
		number: "02",
		icon: <CheckIcon className="w-6 h-6" />,
		title: "Email Verifier",
		description:
			"Verify emails within one-click. We will check if the email is valid and working. No more invalid emails.",
	},
	{
		image: "/images/process/3.png",
		number: "03",
		icon: <SendIcon className="w-6 h-6" />,
		title: "Email Sender",
		description:
			"Cold Outreach Leads in Seconds. We will send emails to the verified emails and collect the data you need.",
	},
];
