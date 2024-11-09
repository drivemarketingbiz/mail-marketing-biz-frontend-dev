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
		title: "Lead Discovery",
		description:
			"Find potential customers from your target audience across multiple platforms with our advanced prospecting tools.",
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
		title: "Email Validation",
		description:
			"Ensure high deliverability rates with our advanced email verification system that checks email validity and quality.",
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
		title: "Contact Management",
		description:
			"Easily organize and manage your contact lists with our intuitive interface. Import, segment, and maintain your leads effortlessly.",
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
		title: "Domain Management",
		description:
			"Manage multiple sending domains and improve deliverability with our comprehensive domain management system.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/connectDomains.png"
					width={150}
					height={150}
					objectFit="contain"
					alt="Domain Management"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Data Export",
		description:
			"Export your contact lists and campaign data in CSV format for seamless integration with your existing tools and workflows.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/downloadCSV.png"
					layout="fill"
					objectFit="cover"
					alt="Data Export"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Email Campaign Builder",
		description:
			"Create professional email campaigns with our intuitive drag-and-drop editor. Customize templates and personalize content easily.",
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
		title: "Domain Warmup",
		description:
			"Gradually build your domain's reputation with our automated warmup process to ensure optimal email deliverability.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/domainsWarmup.png"
					layout="fill"
					objectFit="cover"
					alt="Domain Warmup"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
	{
		title: "Domain Acquisition",
		description:
			"Streamline your email infrastructure by easily purchasing and setting up new sending domains through our platform.",
		header: (
			<Skeleton>
				<Image
					src="/images/features/autoBuyDomains.png"
					width={150}
					height={150}
					objectFit="contain"
					alt="Domain Acquisition"
					objectPosition="center"
				/>
			</Skeleton>
		),
	},
];
