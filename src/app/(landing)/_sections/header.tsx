import { Button } from "@/components/ui/button";
import Link from "next/link";
import Navbar from "./navbar";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import { ArrowTopRightIcon, LightningBoltIcon } from "@radix-ui/react-icons";

const Header = () => {
	return (
		<header className="w-full flex flex-col justify-between relative py-6">
			<Navbar />
			<div className="flex-grow flex items-center justify-center flex-col gap-6 md:gap-10 relative pt-24 md:pt-32">
				<div className="flex items-center justify-center text-center flex-col gap-4 md:gap-8 max-w-6xl px-4">
					<Link href="/lifetime">
						<div className="flex items-center gap-2 bg-white/80 backdrop-blur-lg px-4 py-2 rounded-full border border-primary/15 hover:scale-105 transition-all duration-200">
							<Sparkles className="h-3 w-3 text-yellow-500" />
							<span className="text-sm font-medium text-primary">
								Get Lifetime Offer Now
							</span>
							<Badge variant="secondary" className="bg-primary/10">
								-67%
							</Badge>
						</div>
					</Link>

					<h1 className="lg:text-7xl md:text-6xl sm:text-5xl text-4xl font-semibold text-primary capitalize">
						Get more clients by scaling your cold email outreach
					</h1>
					<p className="md:text-2xl sm:text-lg text-base font-normal max-w-3xl px-4 md:px-0">
						Expand your client base with our verified lead generation tool. Send
						targeted emails, track your results, and grow your business.
					</p>

					<div className="flex items-center justify-center gap-4">
						<Link href="/dashboard">
							<Button icon={<LightningBoltIcon />}>Get Started</Button>
						</Link>
						<Button variant="outline" icon={<ArrowTopRightIcon />}>
							Learn More
						</Button>
					</div>
				</div>

				<div className="flex items-center justify-between gap-4 relative w-full max-w-[300px] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[1062px] mt-8 sm:mt-4">
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -top-2 sm:-top-2 -left-2 sm:-left-4 w-[90px] sm:w-[120px] md:w-[140px] text-xs sm:text-sm"
					>
						Collect
					</Button>
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -top-2 sm:-top-2 -right-2 sm:-right-4 w-[90px] sm:w-[120px] md:w-[140px] text-xs sm:text-sm"
					>
						Send
					</Button>
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -bottom-2 sm:-bottom-4 left-1/2 -translate-x-1/2 w-[140px] sm:w-[200px] md:w-[240px] text-xs sm:text-sm"
					>
						Track
					</Button>
					<svg
						className="w-full h-auto hidden sm:block"
						viewBox="0 0 1062 161"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M1061.5 2.48193C851.248 2.48193 851.248 142.037 641 159.482"
							stroke="black"
							strokeWidth="3"
							strokeDasharray="6 6"
						/>
						<path
							d="M0.49646 2.48193C223.748 2.48193 223.748 142.037 447 159.482"
							stroke="black"
							strokeWidth="3"
							strokeDasharray="6 6"
						/>
					</svg>
				</div>

				<div className="flex flex-col items-center justify-center gap-6 md:gap-8 mt-10">
					<p className="text-sm md:text-base text-primary font-medium">
						As seen on
					</p>
					<div className="grid grid-cols-4 items-center gap-6 sm:gap-10">
						{Platforms.map((platform) => (
							<Image
								key={platform.image}
								src={platform.image}
								alt={platform.image}
								width={150}
								height={150}
								className="object-contain w-[80px] sm:w-[80px] md:w-[150px]"
							/>
						))}
					</div>
				</div>
			</div>
		</header>
	);
};

export default Header;

const Platforms = [
	{
		image: "/images/platforms/liveblocks.svg",
	},
	{
		image: "/images/platforms/payload.svg",
	},
	{
		image: "/images/platforms/startups.svg",
	},
	{
		image: "/images/platforms/chatbase.svg",
	},
];
