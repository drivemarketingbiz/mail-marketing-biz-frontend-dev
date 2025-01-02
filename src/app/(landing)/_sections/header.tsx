import { Button } from "@/components/ui/button";
import Link from "next/link";
import Navbar from "./navbar";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import { ArrowTopRightIcon, LightningBoltIcon } from "@radix-ui/react-icons";

const Header = () => {
	return (
		<header className="w-full flex flex-col justify-between relative py-6 bg-grid-black/[0.15]">
			<Navbar />
			<div className="flex-grow flex items-center justify-center flex-col gap-6 md:gap-10 relative pt-24 md:pt-32 z-50">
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

				<div className="max-w-[1440px] w-full h-[700px] bg-black rounded-3xl"></div>
			</div>

			<div className="absolute pointer-events-none inset-0 flex items-center justify-center bg-white [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] -z-1"></div>
		</header>
	);
};

export default Header;
