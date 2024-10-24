import Marquee from "react-fast-marquee";
import Image from "next/image";

const Testimonials = () => {
	return (
		<div className="w-full flex flex-col gap-14 items-center justify-center p-4 sm:p-8">
			<div className="flex flex-col items-start md:items-center justify-start md:justify-center md:gap-5 gap-3 max-w-2xl md:text-center text-left text-primary">
				<h2 className="md:text-5xl text-3xl font-bold">
					What our customers say
				</h2>
				<p className="md:text-lg text-base text-gray-600 font-medium">
					Our customers love us and we love them back! ❤️
				</p>
			</div>

			<div className="flex flex-col items-center justify-center w-full">
				<Marquee
					direction="left"
					autoFill
					pauseOnHover
					gradient
					gradientWidth="50px"
					gradientColor="#EFFDE0"
					speed={30}
				>
					{testimonials.map((testimonial, i: number) => (
						<TestimonialCard
							key={i}
							testimonial={testimonial.testimonial}
							user={testimonial.user}
						/>
					))}
				</Marquee>

				<Marquee
					direction="right"
					autoFill
					pauseOnHover
					gradient
					gradientWidth="50px"
					gradientColor="#EFFDE0"
					speed={30}
				>
					{testimonials.map((testimonial, i: number) => (
						<TestimonialCard
							key={i}
							testimonial={testimonial.testimonial}
							user={testimonial.user}
						/>
					))}
				</Marquee>
			</div>
		</div>
	);
};

export default Testimonials;

interface User {
	name: string;
	designation: string;
	image: string;
}

interface TestimonialProps {
	testimonial: string;
	user: User;
}

const TestimonialCard: React.FC<TestimonialProps> = ({ testimonial, user }) => {
	return (
		<div className="bg-[#DEF4C6] w-[400px] m-4 rounded-lg p-4 flex flex-col items-start justify-between gap-5 min-h-[240px] border">
			<p className="text-base text-gray-800">{testimonial}</p>

			<div className="flex items-center gap-2">
				<div className="w-10 h-10 rounded-full overflow-hidden relative">
					<Image
						src={user.image}
						layout="fill"
						objectFit="cover"
						alt={user.name}
					/>
				</div>
				<div className="flex flex-col items-start">
					<h3 className="text-base font-bold">{user.name}</h3>
					<p className="text-[13px] text-gray-700">@{user.designation}</p>
				</div>
			</div>
		</div>
	);
};

const testimonials = [
	{
		testimonial:
			"MooseMail has revolutionized our lead generation process. The ability to collect and verify emails from various social media platforms is game-changing. Our outreach campaigns have never been more effective!",
		user: {
			name: "Sarah K.",
			designation: "Marketing Director",
			image: "/images/users/1.png",
		},
	},
	{
		testimonial:
			"The email verification feature is a lifesaver. No more bounced emails or wasted efforts. MooseMail has significantly improved our email deliverability rates.",
		user: {
			name: "Mike R.",
			designation: "Sales Manager",
			image: "/images/users/2.png",
		},
	},
	{
		testimonial:
			"As a startup founder, MooseMail has been instrumental in our growth. The all-in-one platform for lead generation, email verification, and campaign management saves us so much time and resources.",
		user: {
			name: "Emily Chen",
			designation: "CEO, TechStart",
			image: "/images/users/3.png",
		},
	},
	{
		testimonial:
			"The analytics provided by MooseMail are incredibly insightful. We can now make data-driven decisions to optimize our email campaigns and improve our conversion rates.",
		user: {
			name: "Tom L.",
			designation: "Digital Marketing Specialist",
			image: "/images/users/4.png",
		},
	},
	{
		testimonial:
			"MooseMail's domain warmup feature has been a game-changer for our new email domains. We've seen a significant improvement in our email deliverability since using this service.",
		user: {
			name: "Jessica M.",
			designation: "Email Marketing Manager",
			image: "/images/users/5.png",
		},
	},
	{
		testimonial:
			"The ease of use and powerful features make MooseMail stand out. From scraping leads to running targeted campaigns, everything is streamlined and efficient.",
		user: {
			name: "Alex T.",
			designation: "Growth Hacker",
			image: "/images/users/1.png",
		},
	},
	{
		testimonial:
			"MooseMail's customer support is top-notch. They've been incredibly helpful in optimizing our lead generation and email marketing strategies.",
		user: {
			name: "Robert J.",
			designation: "Customer Success Manager",
			image: "/images/users/2.png",
		},
	},
	{
		testimonial:
			"The ability to automatically buy and warm up domains has streamlined our outreach process. MooseMail truly offers an end-to-end solution for email marketing.",
		user: {
			name: "Lisa N.",
			designation: "Outbound Sales Specialist",
			image: "/images/users/3.png",
		},
	},
	{
		testimonial:
			"MooseMail's integration capabilities are excellent. It fits seamlessly into our existing tech stack, making our workflow much more efficient.",
		user: {
			name: "David W.",
			designation: "CTO, MarketBoost",
			image: "/images/users/4.png",
		},
	},
	{
		testimonial:
			"The email editor in MooseMail is intuitive and feature-rich. Creating professional-looking email templates has never been easier. It's a fantastic all-in-one platform for our email marketing needs.",
		user: {
			name: "Emma S.",
			designation: "Content Marketing Manager",
			image: "/images/users/5.png",
		},
	},
];
