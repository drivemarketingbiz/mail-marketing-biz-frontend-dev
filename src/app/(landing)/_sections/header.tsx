import { Button } from "@/components/ui/button";
import { Tangerine } from "next/font/google";
import Link from "next/link";
import Navbar from "./navbar";
import Image from "next/image";

const font = Tangerine({
	subsets: ["latin"],
	weight: ["400", "700"],
});

const Header = () => {
	return (
		<header className="w-full flex flex-col justify-between relative py-6">
			<Navbar />
			<div className="flex-grow flex items-center justify-center flex-col gap-10 relative pt-24">
				<div className="flex items-center justify-center text-center flex-col gap-6 md:gap-8 max-w-4xl">
					<h1 className="lg:text-7xl md:text-6xl sm:text-5xl text-3xl font-semibold text-primary">
						Grow Your Business with Targeted{" "}
						<span className={`${font.className} text-[90px]`}>
							Lead Generation
						</span>
					</h1>
					<p className="md:text-2xl sm:text-lg font-medium max-w-lg">
						Find verified leads, send targeted emails, and track your results -
						all in one place.
					</p>

					<div className="flex items-center justify-center gap-4 flex-col">
						<Link href="/dashboard">
							<Button>Try MooseMail</Button>
						</Link>
						<p className="text-sm text-[#1C7C54] font-medium">
							No credit card required
						</p>
					</div>
				</div>

				<div className="flex items-center justify-between gap-4 relative">
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -top-2 -left-4 w-[140px]"
					>
						Collect
					</Button>
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -top-2 -right-4 w-[140px]"
					>
						Send
					</Button>
					<Button
						variant="outline"
						className="bg-[#B1CF5F] absolute -bottom-4 left-1/2 -translate-x-1/2 w-[240px]"
					>
						Track
					</Button>
					<svg
						width="1062"
						height="161"
						viewBox="0 0 1062 161"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M1061.5 2.48193C851.248 2.48193 851.248 142.037 641 159.482"
							stroke="black"
							stroke-width="3"
							stroke-dasharray="6 6"
						/>
						<path
							d="M0.49646 2.48193C223.748 2.48193 223.748 142.037 447 159.482"
							stroke="black"
							stroke-width="3"
							stroke-dasharray="6 6"
						/>
					</svg>
				</div>

				<div className="flex flex-col items-center justify-center gap-8 mt-10">
					<p className="text-base text-primary font-medium">As seen on</p>
					<div className="flex items-center justify-center gap-10">
						{Platforms.map((platform) => (
							<Image
								key={platform.image}
								src={platform.image}
								alt={platform.image}
								width={150}
								height={150}
								className="object-contain"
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
