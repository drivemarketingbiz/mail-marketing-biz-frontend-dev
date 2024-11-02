import { BentoGrid, BentoGridItem } from "@/components/bento-grid";
import Image from "next/image";

const Features = () => {
	return (
		<div className="w-full flex flex-col gap-8 md:gap-14 items-center justify-center p-4 sm:p-8">
			<div className="flex flex-col items-start md:items-center justify-start md:justify-center md:gap-5 gap-3 max-w-2xl md:text-center text-left text-primary">
				<h2 className="md:text-5xl text-2xl font-bold">
					All-in-one platform for your email marketing needs
				</h2>
			</div>
			<BentoGrid className="mx-auto w-full">
				{items.map((item, i) => (
					<BentoGridItem
						key={i}
						title={item.title}
						description={item.description}
						header={item.header}
						className={
							i === 0 || i === 5
								? "md:col-span-2"
								: i === 6 || i === 7
								? "md:col-span-2"
								: ""
						}
					/>
				))}
			</BentoGrid>
		</div>
	);
};

export default Features;

const Skeleton = ({ children }: { children?: React.ReactNode }) => (
	<div className="relative flex items-center justify-center h-full min-h-[250px] w-full overflow-hidden">
		{children}
	</div>
);
const items = [
	{
		title: "Leads Generation",
		description:
			"Elevate your writing with real-time suggestions, grammar checks, and stylistic improvements.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/leadGeneration.png"
					fill
					objectFit="contain"
					alt="Lead Generation"
					objectPosition="center"
					className="w-full !h-[220px] my-auto"
				/>
			</Skeleton>
		),
	},
	{
		title: "Email Verification",
		description:
			"Jumpstart your writing process with AI-driven titles and structured outlines.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/emailVerification.png"
					fill
					objectFit="contain"
					alt="Email Verification"
					objectPosition="center"
					className="w-full h-full"
				/>
			</Skeleton>
		),
	},
	{
		title: "Upload Contact Lists",
		description:
			"Simplify your research process with quick access to scholarly articles, journals, and citations.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/uploadContacts.png"
					fill
					objectFit="contain"
					alt="Upload Contact Lists"
					objectPosition="center"
					className="w-full h-full"
				/>
			</Skeleton>
		),
	},
	{
		title: "Connect Domains",
		description:
			"Automatically format citations in APA, MLA, Chicago, and more, making referencing a breeze.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/connectDomains.png"
					width={150}
					height={150}
					objectFit="contain"
					alt="Research"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Download in CSV",
		description:
			"Access comprehensive guides on various academic subjects to kickstart your learning or deepen your understanding.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/downloadCSV.png"
					layout="fill"
					objectFit="cover"
					alt="Research"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Email Editors",
		description:
			"Dive deeper into topics with our question-solving feature, offering detailed explanations.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/emailEditors.png"
					fill
					objectFit="contain"
					alt="Email Editors"
					objectPosition="center"
					className="w-full h-full"
				/>
			</Skeleton>
		),
	},
	{
		title: "Domains Warmup",
		description:
			"An Intelligent writing assistant that helps you write better, faster, and with confidence.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/domainsWarmup.png"
					layout="fill"
					objectFit="cover"
					alt="Research"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Auto Buy Domains",
		description:
			"An Intelligent writing assistant that helps you write better, faster, and with confidence.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/autoBuyDomains.png"
					width={150}
					height={150}
					objectFit="contain"
					alt="Research"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
];
