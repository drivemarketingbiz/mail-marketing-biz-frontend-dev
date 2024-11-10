import Marquee from "react-fast-marquee";

const Testimonials = () => {
	return (
		<div className="w-full flex flex-col gap-8 md:gap-14 items-center justify-center p-4 sm:p-8">
			<div className="flex flex-col items-center justify-center md:gap-5 gap-3 max-w-2xl md:text-center text-left text-primary">
				<h2 className="md:text-5xl text-2xl font-bold">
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
			"MooseMail has transformed our lead generation process. The ability to collect and verify emails from LinkedIn and Instagram has helped us reach the right prospects. Our conversion rates have improved significantly!",
		user: {
			name: "Sarah K.",
			designation: "Marketing Director",
		},
	},
	{
		testimonial:
			"The email verification feature is incredibly accurate. We used to waste time on bounced emails, but now our deliverability rate is consistently above 95%. Worth every penny!",
		user: {
			name: "Mike R.",
			designation: "Sales Manager",
		},
	},
	{
		testimonial:
			"As a startup founder, I needed a cost-effective solution for lead generation. MooseMail not only fits our budget but also provides enterprise-level features. It's been crucial for our growth.",
		user: {
			name: "Emily Chen",
			designation: "CEO, TechStart",
		},
	},
	{
		testimonial:
			"The analytics dashboard gives us clear insights into our campaign performance. We can now make data-driven decisions to optimize our outreach strategy.",
		user: {
			name: "Tom L.",
			designation: "Digital Marketing Specialist",
		},
	},
	{
		testimonial:
			"I was skeptical about automated lead generation, but MooseMail changed my mind. The quality of leads is consistently high, and the verification process saves us from wasting time on invalid contacts.",
		user: {
			name: "Jessica M.",
			designation: "Email Marketing Manager",
		},
	},
	{
		testimonial:
			"The platform is intuitive and powerful. We've automated our entire lead generation process, from scraping to verification to outreach. It's a game-changer for our sales team.",
		user: {
			name: "Alex T.",
			designation: "Growth Hacker",
		},
	},
	{
		testimonial:
			"Customer support has been exceptional. They helped us optimize our targeting strategy and improved our campaign performance significantly.",
		user: {
			name: "Robert J.",
			designation: "Customer Success Manager",
		},
	},
	{
		testimonial:
			"We've tried other lead generation tools, but MooseMail stands out for its accuracy and ease of use. The automated verification process is a huge time-saver.",
		user: {
			name: "Lisa N.",
			designation: "Outbound Sales Specialist",
		},
	},
	{
		testimonial:
			"The API integration was seamless. We've connected MooseMail with our CRM, and the workflow automation has increased our team's productivity by 3x.",
		user: {
			name: "David W.",
			designation: "CTO, MarketBoost",
		},
	},
	{
		testimonial:
			"MooseMail's lead quality is consistently high. The platform helps us target the right prospects, and the verification system ensures we're only reaching out to valid contacts.",
		user: {
			name: "Emma S.",
			designation: "Content Marketing Manager",
		},
	},
];
