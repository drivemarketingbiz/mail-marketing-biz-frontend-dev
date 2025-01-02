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
		description: string;
	};
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ feature }) => (
	<div className="w-full bg-secondary overflow-hidden text-primary rounded-2xl border h-[400px]">
		<div className="w-full relative border-b border-gray-200 flex items-center justify-center h-1/2">
			<div className="flex items-center justify-center">
				<div className="w-16 h-16 sm:w-[65px] sm:h-[65px] rounded-2xl shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)] bg-white p-1">
					<Image
						src={feature.image}
						alt={feature.number}
						fill
						objectFit="cover"
						objectPosition="top"
						className="w-full h-full"
					/>
				</div>
			</div>
		</div>
		<div className="w-full flex items-start justify-center flex-col gap-4 text-left p-4 sm:p-6 h-1/2">
			<h4 className="text-lg sm:text-4xl font-bold">{feature.number}</h4>
			<p className="text-sm sm:text-lg">{feature.description}</p>
		</div>
	</div>
);

const featureList = [
	{
		image: "/images/process/1.png",
		number: "01",
		description:
			"Collect milions of emails from any social media platform. Don't worry about the platform, we got you covered.",
	},
	{
		image: "/images/process/2.png",
		number: "02",
		description:
			"Verify emails within one-click. We will check if the email is valid and working. No more invalid emails.",
	},
	{
		image: "/images/process/3.png",
		number: "03",
		description:
			"Cold Outreach Leads in Seconds. We will send emails to the verified emails and collect the data you need.",
	},
];
